import Link from 'next/link';
import {
  Zap,
  MessageSquare,
  Image,
  Code,
  Globe,
  Shield,
  ArrowRight,
  Check,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg">MindFlow AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm text-muted hover:text-text">
              Features
            </Link>
            <Link href="#pricing" className="text-sm text-muted hover:text-text">
              Pricing
            </Link>
            <Link href="#api" className="text-sm text-muted hover:text-text">
              API
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/chat">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-6">
            <Star className="h-3 w-3 mr-1 fill-current" />
            Powered by Claude AI
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Your Intelligent AI Assistant
          </h1>

          <p className="text-xl text-muted mb-8 max-w-2xl mx-auto">
            MindFlow AI helps you write, code, analyze, and create with the power of Claude.
            Experience the future of AI-powered productivity.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/chat">
              <Button size="xl" variant="gradient" className="gap-2">
                Start Free <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="#pricing">
              <Button size="xl" variant="outline">
                View Pricing
              </Button>
            </Link>
          </div>

          <p className="text-sm text-muted mt-4">
            Free tier available. No credit card required.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-background-secondary">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need
            </h2>
            <p className="text-muted max-w-2xl mx-auto">
              Powerful features designed to enhance your productivity and creativity.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<MessageSquare className="h-6 w-6" />}
              title="Natural Conversations"
              description="Have fluid, context-aware conversations. MindFlow remembers your chat history and preferences."
            />
            <FeatureCard
              icon={<Image className="h-6 w-6" />}
              title="Image Understanding"
              description="Upload images and get detailed analysis. Perfect for diagrams, screenshots, and visual content."
            />
            <FeatureCard
              icon={<Code className="h-6 w-6" />}
              title="Code Assistant"
              description="Write, debug, and explain code in any programming language with syntax highlighting."
            />
            <FeatureCard
              icon={<Globe className="h-6 w-6" />}
              title="Korean Optimized"
              description="Perfectly tuned for Korean language with natural understanding of Korean context."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="Privacy First"
              description="Your data is encrypted and never used for training. Full GDPR/PIPA compliance."
            />
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="Lightning Fast"
              description="Optimized streaming for real-time responses. Korean CDN for ultra-low latency."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-muted max-w-2xl mx-auto">
              Start free, upgrade when you need more. 50% cheaper than global competitors.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Free Plan */}
            <div className="rounded-2xl border border-border p-8 bg-background">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">₩0</span>
                <span className="text-muted">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature>20 messages per day</PricingFeature>
                <PricingFeature>Basic AI model</PricingFeature>
                <PricingFeature>7-day history</PricingFeature>
                <PricingFeature>Image upload</PricingFeature>
              </ul>
              <Link href="/chat">
                <Button variant="outline" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="rounded-2xl border-2 border-primary p-8 bg-background relative">
              <Badge variant="pro" className="absolute -top-3 left-1/2 -translate-x-1/2">
                Most Popular
              </Badge>
              <h3 className="text-xl font-bold mb-2">Pro</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">₩14,900</span>
                <span className="text-muted">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature>Unlimited messages</PricingFeature>
                <PricingFeature>Advanced AI model</PricingFeature>
                <PricingFeature>1-year history</PricingFeature>
                <PricingFeature>Voice input</PricingFeature>
                <PricingFeature>File upload</PricingFeature>
                <PricingFeature>Export conversations</PricingFeature>
                <PricingFeature>Priority support</PricingFeature>
              </ul>
              <Link href="/login?plan=pro">
                <Button variant="gradient" className="w-full">
                  Start 7-Day Trial
                </Button>
              </Link>
            </div>

            {/* Yearly Plan */}
            <div className="rounded-2xl border border-border p-8 bg-background">
              <h3 className="text-xl font-bold mb-2">Pro Yearly</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">₩119,000</span>
                <span className="text-muted">/year</span>
                <Badge variant="success" className="ml-2">Save 33%</Badge>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature>Everything in Pro</PricingFeature>
                <PricingFeature>2 months free</PricingFeature>
                <PricingFeature>Dedicated support</PricingFeature>
                <PricingFeature>Early access to features</PricingFeature>
              </ul>
              <Link href="/login?plan=yearly">
                <Button variant="outline" className="w-full">
                  Get Yearly Plan
                </Button>
              </Link>
            </div>
          </div>

          {/* API Pricing */}
          <div id="api" className="mt-12 p-8 rounded-2xl bg-surface border border-border">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-2">API Access</h3>
                <p className="text-muted">
                  Build your own apps with our OpenAI-compatible API.
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted">Starting at</p>
                <p className="text-2xl font-bold">
                  ₩0.5<span className="text-base font-normal text-muted"> / 1K tokens</span>
                </p>
              </div>
              <Link href="/api-keys">
                <Button>Get API Key</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto max-w-4xl text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Join thousands of users who are already boosting their productivity with MindFlow AI.
          </p>
          <Link href="/chat">
            <Button size="xl" className="bg-white text-primary hover:bg-white/90">
              Start Free Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">MindFlow AI</span>
            </div>

            <div className="flex gap-6 text-sm text-muted">
              <Link href="/privacy" className="hover:text-text">Privacy</Link>
              <Link href="/terms" className="hover:text-text">Terms</Link>
              <Link href="/contact" className="hover:text-text">Contact</Link>
            </div>

            <p className="text-sm text-muted">
              © 2024 MindFlow AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-2xl bg-background border border-border hover:border-primary/50 transition-colors">
      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted">{description}</p>
    </div>
  );
}

function PricingFeature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Check className="h-4 w-4 text-success" />
      <span className="text-sm">{children}</span>
    </li>
  );
}
