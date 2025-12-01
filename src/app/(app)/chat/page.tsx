'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, Zap, Code, Image, Globe, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChatStore } from '@/stores/chat';

const suggestions = [
  {
    icon: <MessageSquare className="h-5 w-5" />,
    title: 'Help me write',
    description: 'an email, blog post, or document',
    prompt: 'Help me write a professional email about ',
  },
  {
    icon: <Code className="h-5 w-5" />,
    title: 'Debug my code',
    description: 'find and fix issues in my code',
    prompt: 'Help me debug this code: ',
  },
  {
    icon: <Image className="h-5 w-5" />,
    title: 'Analyze an image',
    description: 'describe or extract text from images',
    prompt: 'Analyze this image and describe what you see.',
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: 'Translate text',
    description: 'translate between languages',
    prompt: 'Translate the following text to English: ',
  },
  {
    icon: <FileText className="h-5 w-5" />,
    title: 'Summarize',
    description: 'condense long content into key points',
    prompt: 'Summarize the following content: ',
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: 'Brainstorm ideas',
    description: 'generate creative solutions',
    prompt: 'Help me brainstorm ideas for ',
  },
];

export default function ChatPage() {
  const router = useRouter();
  const { setCurrentConversation } = useChatStore();
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    setCurrentConversation(null);
  }, [setCurrentConversation]);

  const createNewChat = async (initialPrompt?: string) => {
    if (isCreating) return;
    setIsCreating(true);

    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Chat' }),
      });

      if (response.ok) {
        const conversation = await response.json();
        setCurrentConversation(conversation.id);

        // Navigate with initial prompt if provided
        if (initialPrompt) {
          router.push(`/chat/${conversation.id}?prompt=${encodeURIComponent(initialPrompt)}`);
        } else {
          router.push(`/chat/${conversation.id}`);
        }
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Logo */}
        <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-8">
          <Zap className="h-10 w-10 text-white" />
        </div>

        {/* Welcome Text */}
        <h1 className="text-3xl font-bold mb-3">How can I help you today?</h1>
        <p className="text-muted mb-8">
          Start a conversation or choose a suggestion below.
        </p>

        {/* Start Chat Button */}
        <Button
          size="lg"
          variant="gradient"
          onClick={() => createNewChat()}
          disabled={isCreating}
          className="mb-8"
        >
          {isCreating ? 'Creating...' : 'Start New Chat'}
        </Button>

        {/* Suggestions Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => createNewChat(suggestion.prompt)}
              disabled={isCreating}
              className="p-4 rounded-xl border border-border bg-surface hover:bg-surface-hover hover:border-primary/50 transition-all text-left group"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                {suggestion.icon}
              </div>
              <h3 className="font-medium mb-1">{suggestion.title}</h3>
              <p className="text-xs text-muted">{suggestion.description}</p>
            </button>
          ))}
        </div>

        {/* Keyboard Shortcut Hint */}
        <p className="text-xs text-muted mt-8">
          Press{' '}
          <kbd className="px-1.5 py-0.5 bg-surface rounded text-[10px] mx-1">
            Cmd
          </kbd>
          +
          <kbd className="px-1.5 py-0.5 bg-surface rounded text-[10px] mx-1">
            K
          </kbd>
          to start a new chat anytime
        </p>
      </div>
    </div>
  );
}
