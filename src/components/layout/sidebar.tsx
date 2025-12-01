'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  X,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatStore } from '@/stores/chat';
import { formatDate, cn, truncate } from '@/lib/utils';
import type { Conversation } from '@/types';

export function Sidebar() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const {
    conversations,
    setConversations,
    currentConversationId,
    setCurrentConversation,
    deleteConversation,
    sidebarOpen,
    setSidebarOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useChatStore();

  const currentId = params?.id as string;

  // Fetch conversations
  useEffect(() => {
    if (session?.user) {
      fetchConversations();
    }
  }, [session]);

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations');
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const handleNewChat = async () => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Chat' }),
      });

      if (response.ok) {
        const conversation = await response.json();
        setCurrentConversation(conversation.id);
        router.push(`/chat/${conversation.id}`);
        fetchConversations();
        setMobileMenuOpen(false);
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversation(id);
    router.push(`/chat/${id}`);
    setMobileMenuOpen(false);
  };

  const handleDeleteConversation = async (
    e: React.MouseEvent,
    id: string
  ) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/conversations?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        deleteConversation(id);
        if (currentId === id) {
          router.push('/chat');
        }
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  // Group conversations by date
  const groupedConversations = conversations.reduce(
    (groups, conv) => {
      const date = new Date(conv.updatedAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      let group = 'Older';
      if (date.toDateString() === today.toDateString()) {
        group = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        group = 'Yesterday';
      } else if (date > weekAgo) {
        group = 'This Week';
      }

      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(conv);
      return groups;
    },
    {} as Record<string, Conversation[]>
  );

  const groupOrder = ['Today', 'Yesterday', 'This Week', 'Older'];

  return (
    <>
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative inset-y-0 left-0 z-50 w-72 bg-background-secondary border-r border-border flex flex-col transition-transform duration-300',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          !sidebarOpen && 'lg:-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4 lg:hidden">
            <span className="font-bold text-lg">Conversations</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <Button onClick={handleNewChat} className="w-full gap-2">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>

          <div className="mt-3">
            <Input
              placeholder="Search conversations..."
              icon={<Search className="h-4 w-4" />}
              className="bg-background"
            />
          </div>
        </div>

        {/* Conversation List */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {groupOrder.map((group) => {
              const convs = groupedConversations[group];
              if (!convs || convs.length === 0) return null;

              return (
                <div key={group} className="mb-4">
                  <h3 className="px-3 py-2 text-xs font-medium text-muted uppercase">
                    {group}
                  </h3>
                  <div className="space-y-1">
                    {convs.map((conv) => (
                      <ConversationItem
                        key={conv.id}
                        conversation={conv}
                        isActive={currentId === conv.id}
                        onClick={() => handleSelectConversation(conv.id)}
                        onDelete={(e) => handleDeleteConversation(e, conv.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

            {conversations.length === 0 && (
              <div className="text-center text-muted py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No conversations yet</p>
                <p className="text-sm">Start a new chat to get started</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted text-center">
            {session?.user?.tier === 'FREE' && (
              <p>
                {20 - (session.user.dailyMessageCount || 0)} messages remaining today
              </p>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function ConversationItem({
  conversation,
  isActive,
  onClick,
  onDelete,
}: {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors',
        isActive
          ? 'bg-surface text-text'
          : 'hover:bg-surface-hover text-text-secondary'
      )}
    >
      <MessageSquare className="h-4 w-4 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {truncate(conversation.title, 30)}
        </p>
        <p className="text-xs text-muted">
          {formatDate(conversation.updatedAt)}
        </p>
      </div>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-error/20 rounded transition-all"
      >
        <Trash2 className="h-4 w-4 text-error" />
      </button>
    </div>
  );
}
