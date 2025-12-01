import Link from 'next/link';
import { Mail, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <Link href="/" className="inline-flex items-center gap-2 mb-8">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Zap className="h-7 w-7 text-white" />
          </div>
        </Link>

        {/* Icon */}
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Mail className="h-8 w-8 text-primary" />
        </div>

        {/* Content */}
        <h1 className="text-2xl font-bold mb-2">Check your email</h1>
        <p className="text-muted mb-8">
          We sent you a sign-in link. Click the link in your email to continue.
        </p>

        <Link href="/login">
          <Button variant="outline">Back to Sign In</Button>
        </Link>

        {/* Help Text */}
        <p className="text-xs text-muted mt-8">
          Didn&apos;t receive the email? Check your spam folder or{' '}
          <Link href="/login" className="underline hover:text-text">
            try again
          </Link>
        </p>
      </div>
    </div>
  );
}
