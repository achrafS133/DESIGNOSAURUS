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
| `STRIPE_SECRET_KEY` | Step 3 | Stripe API secret |
| `STRIPE_WEBHOOK_SECRET` | Step 3 | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Step 3 | Stripe publishable key |
| `NEXT_PUBLIC_STRIPE_PRICE_PRO` | Step 3 | Stripe Price ID for Pro |

Never put service-role keys or Stripe secrets in client code. The editor only uses the Supabase anon key and HttpOnly session cookies via `@supabase/ssr`.

## Supabase setup

1. Enable Email auth in the Supabase dashboard.
2. Run the SQL in [`supabase/migrations/001_projects.sql`](supabase/migrations/001_projects.sql) in the SQL editor to create the `projects` table and RLS policies.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — run production build