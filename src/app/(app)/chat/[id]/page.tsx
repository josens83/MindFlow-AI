'use client';

import { useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { MessageList } from '@/components/chat/message-list';
import { ChatInput } from '@/components/chat/chat-input';
import { useChat } from '@/hooks/useChat';
import { useChatStore } from '@/stores/chat';

export default function ChatConversationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const conversationId = params.id as string;
  const initialPrompt = searchParams.get('prompt');

  const { setCurrentConversation } = useChatStore();
  const {
    messages,
    sendMessage,
    stopGeneration,
    isStreaming,
    fetchMessages,
  } = useChat(conversationId);

  useEffect(() => {
    setCurrentConversation(conversationId);
    fetchMessages();
  }, [conversationId, setCurrentConversation, fetchMessages]);

  // Handle initial prompt from query string
  useEffect(() => {
    if (initialPrompt && messages.length === 0) {
      // Small delay to ensure the chat is ready
      const timer = setTimeout(() => {
        sendMessage(initialPrompt);
        // Clear the query param
        window.history.replaceState({}, '', `/chat/${conversationId}`);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [initialPrompt, messages.length, sendMessage, conversationId]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <MessageList messages={messages} isStreaming={isStreaming} />
      <ChatInput
        onSend={sendMessage}
        onStop={stopGeneration}
        isStreaming={isStreaming}
      />
    </div>
  );
}
