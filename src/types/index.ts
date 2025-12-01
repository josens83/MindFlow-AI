// MindFlow AI Type Definitions

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: Attachment[];
  inputTokens?: number;
  outputTokens?: number;
  createdAt: Date;
}

export interface Attachment {
  type: 'image' | 'file' | 'audio';
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  model: 'standard' | 'advanced';
  messageCount: number;
  totalTokens: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  tier: 'FREE' | 'PRO' | 'API';
  dailyMessageCount: number;
  totalTokensUsed: bigint;
  createdAt: Date;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: 'PRO_MONTHLY' | 'PRO_YEARLY' | 'API';
  status: 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'INCOMPLETE' | 'TRIALING';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

export interface ApiKey {
  id: string;
  userId: string;
  keyPrefix: string;
  name: string;
  permissions: string[];
  lastUsedAt?: Date;
  createdAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}

export interface ApiUsage {
  id: string;
  userId: string;
  date: Date;
  endpoint: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

// Tier Limits Configuration
export const TIER_LIMITS = {
  FREE: {
    dailyMessages: 20,
    model: 'standard' as const,
    features: ['text', 'image_upload'],
    historyDays: 7,
  },
  PRO: {
    dailyMessages: Infinity,
    model: 'advanced' as const,
    features: ['text', 'image_upload', 'voice', 'file_upload', 'export'],
    historyDays: 365,
  },
  API: {
    rateLimit: 1000, // per minute
    models: ['standard', 'advanced', 'vision'],
    webhooks: true,
  },
} as const;

// Pricing Configuration
export const PRICING = {
  PRO_MONTHLY: {
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID || 'price_pro_monthly',
    amount: 14900,
    currency: 'krw' as const,
    interval: 'month' as const,
    name: 'Pro Monthly',
  },
  PRO_YEARLY: {
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID || 'price_pro_yearly',
    amount: 119000,
    currency: 'krw' as const,
    interval: 'year' as const,
    name: 'Pro Yearly',
    discount: 33,
  },
  API: {
    inputTokenPrice: 0.5, // per 1K tokens in KRW
    outputTokenPrice: 1.5, // per 1K tokens in KRW
  },
} as const;

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Chat Stream Types
export interface ChatStreamChunk {
  type: 'content_block_delta' | 'message_start' | 'message_stop' | 'error';
  delta?: {
    type: 'text_delta';
    text: string;
  };
  error?: string;
}

// Upload Types
export interface UploadResult {
  url: string;
  name: string;
  size: number;
  mimeType: string;
}
