import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Set STRIPE_SECRET_KEY.");
  return new Stripe(key);
}

export function getProPriceId() {
  const price = process.env.STRIPE_PRICE_PRO || process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO;
  if (!price) throw new Error("Set STRIPE_PRICE_PRO.");
  return price;
}

export function getWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("Set STRIPE_WEBHOOK_SECRET.");
  return secret;
}

export function appOrigin(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function subscriptionPeriodEnd(subscription: Stripe.Subscription) {
  const fromItem = subscription.items?.data?.[0]?.current_period_end;
  const legacy = (subscription as Stripe.Subscription & { current_period_end?: number }).current_period_end;
  const seconds = fromItem ?? legacy;
  return typeof seconds === "number" ? new Date(seconds * 1000).toISOString() : null;
}

export function isProStatus(status: string) {
  return status === "active" || status === "trialing";
}
