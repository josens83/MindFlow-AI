'use client';

import { useRef, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageItem } from './message-item';
import { TypingIndicator } from './typing-indicator';
import type { Message } from '@/types';

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
}

export function MessageList({ messages, isStreaming }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">M</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Welcome to MindFlow AI</h2>
          <p className="text-muted mb-6">
            Your intelligent AI assistant. Ask me anything, upload images, or start a conversation.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <SuggestionCard
              title="Explain a concept"
              description="Break down complex topics"
            />
            <SuggestionCard
              title="Write code"
              description="Help with programming"
            />
            <SuggestionCard
              title="Analyze image"
              description="Describe uploaded images"
            />
            <SuggestionCard
              title="Translate text"
              description="Convert between languages"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {messages.map((message, index) => (
          <MessageItem
            key={message.id}
            message={message}
            isLast={index === messages.length - 1}
            isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
          />
        ))}

        {isStreaming && messages[messages.length - 1]?.role === 'user' && (
          <TypingIndicator />
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}

function SuggestionCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="p-3 rounded-lg border border-border hover:bg-surface-hover cursor-pointer transition-colors text-left">
      <p className="font-medium">{title}</p>
      <p className="text-xs text-muted">{description}</p>
    </div>
  );
}
