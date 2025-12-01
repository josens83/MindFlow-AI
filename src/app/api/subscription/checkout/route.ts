import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { stripe, getOrCreateCustomer, STRIPE_PRICES } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan } = await req.json();

    if (!plan || !['PRO_MONTHLY', 'PRO_YEARLY'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Get or create Stripe customer
    const customer = await getOrCreateCustomer(
      session.user.email,
      session.user.name || undefined
    );

    // Update subscription record with customer ID
    await db.subscription.upsert({
      where: { userId: session.user.id },
      update: { stripeCustomerId: customer.id },
      create: {
        userId: session.user.id,
        plan: plan as 'PRO_MONTHLY' | 'PRO_YEARLY',
        status: 'INCOMPLETE',
        stripeCustomerId: customer.id,
      },
    });

    // Create checkout session
    const priceId = STRIPE_PRICES[plan as keyof typeof STRIPE_PRICES];

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${req.headers.get('origin')}/subscription?success=true`,
      cancel_url: `${req.headers.get('origin')}/pricing?canceled=true`,
      allow_promotion_codes: true,
      subscription_data: {
        trial_period_days: 7,
      },
      metadata: {
        userId: session.user.id,
        plan,
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
