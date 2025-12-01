import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { constructWebhookEvent } from '@/lib/stripe';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = constructWebhookEvent(body, signature);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan as 'PRO_MONTHLY' | 'PRO_YEARLY';

        if (userId && plan) {
          await db.subscription.update({
            where: { userId },
            data: {
              status: 'ACTIVE',
              stripeSubscriptionId: session.subscription as string,
              stripePriceId: plan === 'PRO_MONTHLY' ? process.env.STRIPE_PRO_MONTHLY_PRICE_ID : process.env.STRIPE_PRO_YEARLY_PRICE_ID,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + (plan === 'PRO_MONTHLY' ? 30 : 365) * 24 * 60 * 60 * 1000),
            },
          });

          await db.user.update({
            where: { id: userId },
            data: { tier: 'PRO' },
          });
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const dbSubscription = await db.subscription.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (dbSubscription) {
          await db.subscription.update({
            where: { id: dbSubscription.id },
            data: {
              status: subscription.status.toUpperCase() as 'ACTIVE' | 'CANCELED' | 'PAST_DUE',
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              currentPeriodEnd: new Date(subscription.current_period_end * 1000),
            },
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const dbSubscription = await db.subscription.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (dbSubscription) {
          await db.subscription.update({
            where: { id: dbSubscription.id },
            data: { status: 'CANCELED' },
          });

          await db.user.update({
            where: { id: dbSubscription.userId },
            data: { tier: 'FREE' },
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        const dbSubscription = await db.subscription.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (dbSubscription) {
          await db.subscription.update({
            where: { id: dbSubscription.id },
            data: { status: 'PAST_DUE' },
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
