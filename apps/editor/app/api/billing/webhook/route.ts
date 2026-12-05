import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, getWebhookSecret, isProStatus, subscriptionPeriodEnd } from "../../../../lib/billing/stripe";
import { createAdminClient } from "../../../../lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = new Set([
  "inactive",
  "incomplete",
  "incomplete_expired",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "paused"
]);

function stripeId(value: string | { id: string } | null | undefined) {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

async function userIdForCustomer(customerId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.user_id ?? null;
}

async function saveSubscription(input: {
  userId: string;
  plan: "free" | "pro";
  status: string;
  customerId?: string | null;
  subscriptionId?: string | null;
  periodEnd?: string | null;
}) {
  const admin = createAdminClient();
  const row: Record<string, string | null> = {
    user_id: input.userId,
    plan: input.plan,
    status: STATUSES.has(input.status) ? input.status : "inactive",
    updated_at: new Date().toISOString()
  };
  if (input.customerId) row.stripe_customer_id = input.customerId;
  if (input.subscriptionId) row.stripe_subscription_id = input.subscriptionId;
  if (input.periodEnd) row.current_period_end = input.periodEnd;

  const { error } = await admin.from("subscriptions").upsert(row, { onConflict: "user_id" });
  if (error) throw new Error(error.message);
}

async function applySubscription(subscription: Stripe.Subscription) {
  const customerId = stripeId(subscription.customer);
  const userId = subscription.metadata?.user_id || (customerId ? await userIdForCustomer(customerId) : null);
  if (!userId) return;
  const status = subscription.status;
  await saveSubscription({
    userId,
    plan: isProStatus(status) ? "pro" : "free",
    status,
    customerId,
    subscriptionId: subscription.id,
    periodEnd: subscriptionPeriodEnd(subscription)
  });
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(await request.text(), signature, getWebhookSecret());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid Stripe webhook.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id ?? session.metadata?.user_id ?? null;
      if (userId && session.mode === "subscription" && session.status === "complete" && session.payment_status !== "unpaid") {
        await saveSubscription({
          userId,
          plan: "pro",
          status: "active",
          customerId: stripeId(session.customer),
          subscriptionId: stripeId(session.subscription)
        });
      }
    }

    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      await applySubscription(event.data.object as Stripe.Subscription);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook handler failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
