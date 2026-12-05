# DESIGNOSAURUS Editor

Next.js sandbox for offline generation, Sandpack preview, ZIP/GitHub export, and (Phase 5) accounts.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Sign in is required before using the editor.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (Phase 5) | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (Phase 5) | Supabase anon key (safe in the browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Billing webhook | Server-only key so Stripe can update the plan |
| `STRIPE_SECRET_KEY` | Billing | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Billing | Stripe webhook signing secret |
| `STRIPE_PRICE_PRO` | Billing | Stripe Price ID for the Pro subscription |

Never put the service-role key or Stripe secrets in client code. The browser only uses the Supabase anon key and HttpOnly session cookies via `@supabase/ssr`. Checkout is created on the server, so a publishable key is not required.

## Supabase setup

1. Enable Email auth in the Supabase dashboard.
2. Run [`supabase/migrations/001_projects.sql`](supabase/migrations/001_projects.sql) to create the `projects` table and RLS policies.
3. Run [`supabase/migrations/002_billing.sql`](supabase/migrations/002_billing.sql) to create plans, the daily usage counter, and the quota functions.

## Plans

The Free plan allows 10 generations per UTC day. Pro is unlimited while the Stripe subscription status is `active` or `trialing`. The editor shows the remaining uses. `POST /api/generate` checks the limit before it compiles a page. A failed compile refunds that use.

`POST /api/billing/checkout` starts Stripe Checkout. `POST /api/billing/webhook` verifies the Stripe signature and writes the plan. Point the webhook at `/api/billing/webhook` on the running editor (for local testing, `stripe listen --forward-to localhost:3000/api/billing/webhook`). Subscribers can open the customer portal from **Manage billing**.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — run production build