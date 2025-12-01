import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default anthropic;

export const MODELS = {
  standard: 'claude-haiku-4-5-20251001',
  advanced: 'claude-sonnet-4-20250514',
  vision: 'claude-sonnet-4-20250514',
} as const;

export type ModelType = keyof typeof MODELS;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

export interface ContentBlock {
  type: 'text' | 'image';
  text?: string;
  source?: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

export async function createChatStream(
  messages: ChatMessage[],
  model: ModelType = 'standard',
  maxTokens: number = 4096
) {
  return anthropic.messages.stream({
    model: MODELS[model],
    max_tokens: maxTokens,
    messages: messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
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
}

export async function createChatCompletion(
  messages: ChatMessage[],
  model: ModelType = 'standard',
  maxTokens: number = 4096
) {
  const response = await anthropic.messages.create({
    model: MODELS[model],
    max_tokens: maxTokens,
    messages: messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
    system: `You are MindFlow AI, a helpful, harmless, and honest AI assistant.
Respond in the same language as the user's message.`,
  });

  return response;
}

export function countTokens(text: string): number {
  // Rough estimation: ~4 characters per token for English, ~2 for Korean
  const koreanChars = (text.match(/[\u3131-\uD79D]/g) || []).length;
  const otherChars = text.length - koreanChars;
  return Math.ceil(koreanChars / 2 + otherChars / 4);
}
