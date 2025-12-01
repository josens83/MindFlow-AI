import { NextRequest } from 'next/server';
import { getSession, checkDailyLimit, incrementMessageCount } from '@/lib/auth';
import { db } from '@/lib/db';
import anthropic, { MODELS, type ChatMessage } from '@/lib/anthropic';
import { generateConversationTitle } from '@/lib/utils';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { conversationId, message, attachments } = await req.json();

    if (!conversationId || !message) {
      return new Response('Missing required fields', { status: 400 });
    }

    // Check daily limit
    const { allowed, remaining } = await checkDailyLimit(session.user.id);
    if (!allowed) {
      return new Response(
        JSON.stringify({
          error: 'daily_limit_exceeded',
          message: 'Upgrade to Pro for unlimited messages',
          remaining: 0,
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get user tier
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { tier: true },
    });

    const modelType = user?.tier === 'PRO' ? 'advanced' : 'standard';

    // Save user message
    await db.message.create({
      data: {
        conversationId,
        role: 'user',
        content: message,
        attachments: attachments ? JSON.stringify(attachments) : null,
      },
    });

    // Get conversation messages for context
    const conversationMessages = await db.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 50, // Limit context window
    });

    // Format messages for Claude
    const messages: ChatMessage[] = conversationMessages.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Update conversation title if it's the first message
    if (conversationMessages.length === 1) {
      const title = generateConversationTitle(message);
      await db.conversation.update({
        where: { id: conversationId },
        data: { title },
      });
    }

    // Create streaming response
    const encoder = new TextEncoder();
    let fullResponse = '';

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const response = await anthropic.messages.stream({
            model: MODELS[modelType],
            max_tokens: 4096,
            messages,
            system: `You are MindFlow AI, a helpful, harmless, and honest AI assistant.
You are designed to help users with a wide range of tasks including:
- Answering questions and providing information
- Writing and editing text
- Coding and technical help
- Creative writing and brainstorming
- Analysis and research
- Translation and language help

Always be helpful, accurate, and respectful. If you're unsure about something, say so.
Respond in the same language as the user's message.`,
          });

          for await (const event of response) {
            if (event.type === 'content_block_delta') {
              const delta = event.delta as { type: string; text?: string };
              if (delta.type === 'text_delta' && delta.text) {
                fullResponse += delta.text;
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ delta: { text: delta.text } })}\n\n`
                  )
                );
              }
            }
          }

          // Save assistant message
          const finalResponse = await response.finalMessage();
          const inputTokens = finalResponse.usage?.input_tokens || 0;
          const outputTokens = finalResponse.usage?.output_tokens || 0;

          await db.message.create({
            data: {
              conversationId,
              role: 'assistant',
              content: fullResponse,
              inputTokens,
              outputTokens,
            },
          });

          // Update conversation stats
          await db.conversation.update({
            where: { id: conversationId },
            data: {
              messageCount: { increment: 2 },
              totalTokens: { increment: inputTokens + outputTokens },
              updatedAt: new Date(),
            },
          });

          // Update user stats
          await incrementMessageCount(session.user.id);
          await db.user.update({
            where: { id: session.user.id },
            data: {
              totalTokensUsed: { increment: inputTokens + outputTokens },
            },
          });

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: 'Failed to generate response' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
