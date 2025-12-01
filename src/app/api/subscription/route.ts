import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscription = await db.subscription.findUnique({
      where: { userId: session.user.id },
    });

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        tier: true,
        dailyMessageCount: true,
        totalTokensUsed: true,
      },
    });

    return NextResponse.json({
      subscription,
      user,
      limits: {
        dailyMessages: user?.tier === 'FREE' ? 20 : Infinity,
        remaining: user?.tier === 'FREE' ? 20 - (user.dailyMessageCount || 0) : Infinity,
      },
    });
  } catch (error) {
    console.error('Failed to fetch subscription:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    );
  }
}
