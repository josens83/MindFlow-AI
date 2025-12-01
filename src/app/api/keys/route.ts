import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { generateApiKey, hashApiKey } from '@/lib/utils';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiKeys = await db.apiKey.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        keyPrefix: true,
        name: true,
        permissions: true,
        lastUsedAt: true,
        createdAt: true,
        expiresAt: true,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(apiKeys);
  } catch (error) {
    console.error('Failed to fetch API keys:', error);
    return NextResponse.json(
      { error: 'Failed to fetch API keys' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check user tier
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { tier: true },
    });

    if (user?.tier !== 'PRO' && user?.tier !== 'API') {
      return NextResponse.json(
        { error: 'Upgrade to Pro to create API keys' },
        { status: 403 }
      );
    }

    const { name, permissions, expiresAt } = await req.json();

    // Generate a new API key
    const rawKey = generateApiKey();
    const keyHash = hashApiKey(rawKey);
    const keyPrefix = rawKey.slice(0, 12) + '...';

    const apiKey = await db.apiKey.create({
      data: {
        userId: session.user.id,
        keyHash,
        keyPrefix,
        name: name || 'Default Key',
        permissions: permissions || ['chat', 'vision'],
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    // Return the full key only once (it won't be stored)
    return NextResponse.json({
      ...apiKey,
      key: rawKey,
    });
  } catch (error) {
    console.error('Failed to create API key:', error);
    return NextResponse.json(
      { error: 'Failed to create API key' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing API key ID' }, { status: 400 });
    }

    // Verify ownership
    const apiKey = await db.apiKey.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!apiKey) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 });
    }

    await db.apiKey.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete API key:', error);
    return NextResponse.json(
      { error: 'Failed to delete API key' },
      { status: 500 }
    );
  }
}
