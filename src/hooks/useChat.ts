'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useChatStore } from '@/stores/chat';
import { useToast } from '@/components/ui/toast';
import type { Message } from '@/types';

export function useChat(conversationId: string) {
  const {
    messages,
    setMessages,
    addMessage,
    updateLastMessage,
    isStreaming,
    setIsStreaming,
    streamingContent,
    setStreamingContent,
    appendStreamingContent,
  } = useChatStore();

  const { addToast } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentMessages = messages[conversationId] || [];

  // Fetch messages on mount
  useEffect(() => {
    if (conversationId && currentMessages.length === 0) {
      fetchMessages();
    }
  }, [conversationId]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(conversationId, data);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const sendMessage = useCallback(
    async (content: string, attachments?: File[]) => {
      if (!content.trim() && (!attachments || attachments.length === 0)) return;

      setIsStreaming(true);
      setStreamingContent('');

      // Create user message
      const userMessage: Message = {
        id: `temp-${Date.now()}`,
        conversationId,
        role: 'user',
        content,
        attachments: attachments?.map((file) => ({
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: URL.createObjectURL(file),
          name: file.name,
          size: file.size,
          mimeType: file.type,
        })),
        createdAt: new Date(),
      };

      // Add user message immediately
      addMessage(conversationId, userMessage);

      // Create placeholder for assistant message
      const assistantMessage: Message = {
        id: `temp-assistant-${Date.now()}`,
        conversationId,
        role: 'assistant',
        content: '',
        createdAt: new Date(),
      };
      addMessage(conversationId, assistantMessage);

      try {
        // Prepare form data for attachments
        let attachmentUrls: string[] = [];
        if (attachments && attachments.length > 0) {
          const formData = new FormData();
          attachments.forEach((file) => formData.append('files', file));

          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          if (uploadResponse.ok) {
            const uploadData = await uploadResponse.json();
            attachmentUrls = uploadData.urls;
          }
        }

        // Create abort controller
        abortControllerRef.current = new AbortController();

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationId,
            message: content,
            attachments: attachmentUrls,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const error = await response.json();
          if (error.error === 'daily_limit_exceeded') {
            addToast({
              title: 'Daily Limit Reached',
              description: 'Upgrade to Pro for unlimited messages',
              variant: 'warning',
            });
          } else {
            throw new Error(error.message || 'Failed to send message');
          }
          return;
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter((line) => line.startsWith('data: '));

          for (const line of lines) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.delta?.text) {
                fullContent += parsed.delta.text;
                updateLastMessage(conversationId, fullContent);
                setStreamingContent(fullContent);
              }
              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch {
              // Skip non-JSON lines
            }
          }
        }

        // Refresh messages from server
        fetchMessages();
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          // User cancelled the request
          return;
        }

        console.error('Failed to send message:', error);
        addToast({
          title: 'Error',
          description: 'Failed to send message. Please try again.',
          variant: 'error',
        });

        // Remove the placeholder messages
        const currentMsgs = messages[conversationId] || [];
        setMessages(
          conversationId,
          currentMsgs.slice(0, -2)
        );
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [conversationId, addMessage, updateLastMessage, setIsStreaming, setStreamingContent, addToast, messages, setMessages]
  );

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
  }, [setIsStreaming]);

  const regenerateLastMessage = useCallback(async () => {
    const currentMsgs = messages[conversationId] || [];
    if (currentMsgs.length < 2) return;

    // Get the last user message
    const lastUserMessageIndex = currentMsgs.findLastIndex(
      (m) => m.role === 'user'
    );
    if (lastUserMessageIndex === -1) return;

    const lastUserMessage = currentMsgs[lastUserMessageIndex];

    // Remove messages after the last user message
    setMessages(conversationId, currentMsgs.slice(0, lastUserMessageIndex + 1));

    // Resend the message
    await sendMessage(lastUserMessage.content);
  }, [conversationId, messages, setMessages, sendMessage]);

  return {
    messages: currentMessages,
    sendMessage,
    stopGeneration,
    regenerateLastMessage,
    isStreaming,
    streamingContent,
    fetchMessages,
  };
}
