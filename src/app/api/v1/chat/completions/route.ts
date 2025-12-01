import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import anthropic, { MODELS } from '@/lib/anthropic';
import { hashApiKey } from '@/lib/utils';

export const runtime = 'nodejs';
export const maxDuration = 60;

// OpenAI-compatible API endpoint
export async function POST(req: NextRequest) {
  try {
    // Get API key from Authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: { message: 'Missing API key', type: 'invalid_request_error' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = authHeader.slice(7);
    const keyHash = hashApiKey(apiKey);

    // Validate API key
    const dbApiKey = await db.apiKey.findFirst({
      where: { keyHash, isActive: true },
      include: { user: true },
    });

    if (!dbApiKey) {
      return new Response(
        JSON.stringify({ error: { message: 'Invalid API key', type: 'invalid_request_error' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check expiration
    if (dbApiKey.expiresAt && dbApiKey.expiresAt < new Date()) {
      return new Response(
        JSON.stringify({ error: { message: 'API key expired', type: 'invalid_request_error' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body (OpenAI-compatible format)
    const body = await req.json();
    const { messages, model = 'gpt-3.5-turbo', stream = false, max_tokens = 4096 } = body;

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: { message: 'messages is required', type: 'invalid_request_error' } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Map OpenAI model names to Claude models
    const modelMapping: Record<string, keyof typeof MODELS> = {
      'gpt-3.5-turbo': 'standard',
      'gpt-4': 'advanced',
      'gpt-4-turbo': 'advanced',
      'gpt-4-vision-preview': 'vision',
    };

    const claudeModel = MODELS[modelMapping[model] || 'standard'];

    // Convert messages format
    const claudeMessages = messages.filter((m: { role: string }) => m.role !== 'system').map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));

    const systemMessage = messages.find((m: { role: string }) => m.role === 'system')?.content || '';

    // Update last used
    await db.apiKey.update({
      where: { id: dbApiKey.id },
      data: { lastUsedAt: new Date() },
    });

    if (stream) {
      // Streaming response
      const encoder = new TextEncoder();

      const responseStream = new ReadableStream({
        async start(controller) {
          try {
            const response = await anthropic.messages.stream({
              model: claudeModel,
              max_tokens,
              system: systemMessage,
              messages: claudeMessages,
            });

            const id = `chatcmpl-${Date.now()}`;
            let totalTokens = 0;

            for await (const event of response) {
              if (event.type === 'content_block_delta') {
                const delta = event.delta as { type: string; text?: string };
                if (delta.type === 'text_delta' && delta.text) {
                  // OpenAI-compatible streaming format
                  const chunk = {
                    id,
                    object: 'chat.completion.chunk',
                    created: Math.floor(Date.now() / 1000),
                    model,
                    choices: [{
                      index: 0,
                      delta: { content: delta.text },
                      finish_reason: null,
                    }],
                  };
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
                }
              }
            }

            // Final message
            const finalMessage = await response.finalMessage();
            totalTokens = (finalMessage.usage?.input_tokens || 0) + (finalMessage.usage?.output_tokens || 0);

            // Record usage
            await db.apiUsage.create({
              data: {
                userId: dbApiKey.userId,
                apiKeyId: dbApiKey.id,
                endpoint: '/v1/chat/completions',
                model: claudeModel,
                inputTokens: finalMessage.usage?.input_tokens || 0,
                outputTokens: finalMessage.usage?.output_tokens || 0,
                cost: ((finalMessage.usage?.input_tokens || 0) * 0.0005 + (finalMessage.usage?.output_tokens || 0) * 0.0015) / 1000,
              },
            });

            // Send final chunk
            const finalChunk = {
              id,
              object: 'chat.completion.chunk',
              created: Math.floor(Date.now() / 1000),
              model,
              choices: [{
                index: 0,
                delta: {},
                finish_reason: 'stop',
              }],
            };
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(finalChunk)}\n\n`));
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (error) {
            console.error('Streaming error:', error);
            controller.close();
          }
        },
      });

      return new Response(responseStream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    } else {
      // Non-streaming response
      const response = await anthropic.messages.create({
        model: claudeModel,
        max_tokens,
        system: systemMessage,
        messages: claudeMessages,
      });

      const content = response.content[0].type === 'text' ? response.content[0].text : '';

      // Record usage
      await db.apiUsage.create({
        data: {
          userId: dbApiKey.userId,
          apiKeyId: dbApiKey.id,
          endpoint: '/v1/chat/completions',
          model: claudeModel,
          inputTokens: response.usage?.input_tokens || 0,
          outputTokens: response.usage?.output_tokens || 0,
          cost: ((response.usage?.input_tokens || 0) * 0.0005 + (response.usage?.output_tokens || 0) * 0.0015) / 1000,
        },
      });

      // OpenAI-compatible response format
      return new Response(
        JSON.stringify({
          id: `chatcmpl-${Date.now()}`,
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model,
          choices: [{
            index: 0,
            message: {
              role: 'assistant',
              content,
            },
            finish_reason: 'stop',
          }],
          usage: {
            prompt_tokens: response.usage?.input_tokens || 0,
            completion_tokens: response.usage?.output_tokens || 0,
            total_tokens: (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0),
          },
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('API error:', error);
    return new Response(
      JSON.stringify({ error: { message: 'Internal server error', type: 'api_error' } }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
