'use client';

import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex gap-4 animate-fade-in">
      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="bg-surface rounded-2xl px-4 py-3 flex items-center gap-1">
        <span className="h-2 w-2 bg-muted rounded-full typing-dot" />
        <span className="h-2 w-2 bg-muted rounded-full typing-dot" />
        <span className="h-2 w-2 bg-muted rounded-full typing-dot" />
      </div>
    </div>
  );
}
