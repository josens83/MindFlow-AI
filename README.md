# MindFlow AI

A powerful AI assistant platform built with Next.js 14, featuring Claude AI integration, Stripe payments, and a responsive design for web and mobile.

## Features

- **AI Chat**: Streaming responses powered by Claude AI
- **Multi-modal**: Image upload and vision capabilities
- **Authentication**: Google, GitHub, and email authentication via NextAuth.js
- **Subscriptions**: Stripe-powered Pro subscriptions
- **API Access**: OpenAI-compatible API for developers
- **Dark/Light Mode**: System-aware theme switching
- **PWA Ready**: Install as a mobile app
- **Korean Optimized**: Full Korean language support

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **AI**: Anthropic Claude API
- **State**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Stripe account
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/mindflow-ai.git
cd mindflow-ai
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your credentials.

5. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

6. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

See `.env.example` for all required environment variables.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (app)/             # Authenticated app routes
│   ├── (auth)/            # Authentication routes
│   └── api/               # API routes
├── components/
│   ├── chat/              # Chat-related components
│   ├── layout/            # Layout components
│   └── ui/                # UI components (shadcn/ui)
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
├── stores/                # Zustand stores
└── types/                 # TypeScript types
```

## Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | ₩0/mo | 20 messages/day, basic model |
| Pro Monthly | ₩14,900/mo | Unlimited, advanced model, voice |
| Pro Yearly | ₩119,000/yr | Everything in Pro + 33% savings |
| API | Pay-as-you-go | ₩0.5/1K input, ₩1.5/1K output |

## API Usage

MindFlow provides an OpenAI-compatible API:

```bash
curl https://api.mindflow.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

## License

MIT License - see LICENSE file for details.
