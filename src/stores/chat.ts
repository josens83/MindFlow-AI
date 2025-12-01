import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, Message } from '@/types';

interface ChatState {
  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;

  // Messages
  messages: Record<string, Message[]>;
  isStreaming: boolean;
  streamingContent: string;

  // UI State
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;

  // Actions
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  deleteConversation: (id: string) => void;
  setCurrentConversation: (id: string | null) => void;

  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateLastMessage: (conversationId: string, content: string) => void;

  setIsStreaming: (isStreaming: boolean) => void;
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (chunk: string) => void;

  setSidebarOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  reset: () => void;
}

const initialState = {
  conversations: [],
  currentConversationId: null,
  messages: {},
  isStreaming: false,
  streamingContent: '',
  sidebarOpen: true,
  mobileMenuOpen: false,
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Conversation Actions
      setConversations: (conversations) => set({ conversations }),

      addConversation: (conversation) =>
        set((state) => ({
          conversations: [conversation, ...state.conversations],
        })),

      updateConversation: (id, updates) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          messages: Object.fromEntries(
            Object.entries(state.messages).filter(([key]) => key !== id)
          ),
          currentConversationId:
            state.currentConversationId === id
              ? null
              : state.currentConversationId,
        })),

      setCurrentConversation: (id) => set({ currentConversationId: id }),

      // Message Actions
      setMessages: (conversationId, messages) =>
        set((state) => ({
          messages: { ...state.messages, [conversationId]: messages },
        })),

      addMessage: (conversationId, message) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: [
              ...(state.messages[conversationId] || []),
              message,
            ],
          },
        })),

      updateLastMessage: (conversationId, content) =>
        set((state) => {
          const msgs = state.messages[conversationId] || [];
          if (msgs.length === 0) return state;

          const updatedMsgs = [...msgs];
          updatedMsgs[updatedMsgs.length - 1] = {
            ...updatedMsgs[updatedMsgs.length - 1],
            content,
          };

          return {
            messages: {
              ...state.messages,
              [conversationId]: updatedMsgs,
            },
          };
        }),

      // Streaming Actions
      setIsStreaming: (isStreaming) => set({ isStreaming }),

      setStreamingContent: (content) => set({ streamingContent: content }),

      appendStreamingContent: (chunk) =>
        set((state) => ({
          streamingContent: state.streamingContent + chunk,
        })),

      // UI Actions
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

      setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'mindflow-chat-storage',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
