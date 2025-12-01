import { NextAuthOptions, getServerSession } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import EmailProvider from 'next-auth/providers/email';
import { db } from './db';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as NextAuthOptions['adapter'],
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    error: '/login',
    verifyRequest: '/verify-email',
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;

        // Fetch user tier from database
        const user = await db.user.findUnique({
          where: { id: token.sub },
          select: { tier: true, dailyMessageCount: true },
        });

        if (user) {
          session.user.tier = user.tier;
          session.user.dailyMessageCount = user.dailyMessageCount;
        }
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
  events: {
    async createUser({ user }) {
      // Initialize new user with free tier
      await db.user.update({
        where: { id: user.id },
        data: {
          tier: 'FREE',
          dailyMessageCount: 0,
          dailyMessageResetAt: new Date(),
        },
      });
    },
  },
};

export async function getSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      subscription: true,
    },
  });

  return user;
}

export async function checkDailyLimit(userId: string): Promise<{
  allowed: boolean;
  remaining: number;
  limit: number;
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      tier: true,
      dailyMessageCount: true,
      dailyMessageResetAt: true,
    },
  });

  if (!user) {
    return { allowed: false, remaining: 0, limit: 0 };
  }

  const now = new Date();
  const resetAt = new Date(user.dailyMessageResetAt);
  const shouldReset = now.getDate() !== resetAt.getDate() ||
                      now.getMonth() !== resetAt.getMonth() ||
                      now.getFullYear() !== resetAt.getFullYear();

  if (shouldReset) {
    await db.user.update({
      where: { id: userId },
      data: {
        dailyMessageCount: 0,
        dailyMessageResetAt: now,
      },
    });
    user.dailyMessageCount = 0;
  }

  const limit = user.tier === 'FREE' ? 20 : Infinity;
  const remaining = Math.max(0, limit - user.dailyMessageCount);
  const allowed = user.tier !== 'FREE' || user.dailyMessageCount < 20;

  return { allowed, remaining, limit };
}

export async function incrementMessageCount(userId: string): Promise<void> {
  await db.user.update({
    where: { id: userId },
    data: {
      dailyMessageCount: { increment: 1 },
    },
  });
}

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      tier?: 'FREE' | 'PRO' | 'API';
      dailyMessageCount?: number;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    sub: string;
  }
}
