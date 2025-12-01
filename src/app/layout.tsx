import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'MindFlow AI - Intelligent AI Assistant',
    template: '%s | MindFlow AI',
  },
  description:
    'MindFlow AI is a powerful AI assistant that helps you with writing, coding, analysis, and more. Powered by Claude.',
  keywords: ['AI', 'ChatGPT', 'Claude', 'AI Assistant', 'Chatbot', 'MindFlow'],
  authors: [{ name: 'MindFlow AI Team' }],
  creator: 'MindFlow AI',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://mindflow.ai',
    siteName: 'MindFlow AI',
    title: 'MindFlow AI - Intelligent AI Assistant',
    description:
      'MindFlow AI is a powerful AI assistant that helps you with writing, coding, analysis, and more.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MindFlow AI',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MindFlow AI - Intelligent AI Assistant',
    description:
      'MindFlow AI is a powerful AI assistant that helps you with writing, coding, analysis, and more.',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
