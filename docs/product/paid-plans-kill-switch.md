# Paid plans kill switch (`PAID_PLANS_ENABLED`)

Planning is free today and nobody is paying. All paid-trip machinery is behind one flag, **default off**. The Stripe code,
routes, tables and env vars are kept, only disabled, so Explorer can come back later (for travel advisors).

## What the flag does (off)

| Where | Behaviour when off |
|---|---|
| `lib/entitlements.ts` `checkGenerationAllowed` | any signed-in user may generate; the entitlement row is not read |
| `lib/entitlements.ts` `consumeOneTrip` | no-op (no credit is consumed) |
| `lib/entitlements.ts` `getPlanState` (`GET /api/me/plan`) | `is_subscriber: true`: the client shows no quota and opens no paywall |
| `POST /api/checkout`, `POST /api/checkout/fulfill` | `404 { error: "paid_plans_disabled" }` |
| `supabase/functions/generate-trip-worker` `consumeOneTripIfApplicable` | returns before charging a credit |
| `POST /api/stripe-webhook` | **unchanged**: still honours past payments and handles `customer.subscription.deleted` |

Anonymous visitors are untouched by this flag (their limits are a separate PR).

## How it is deployed

- **Next.js (Vercel):** nothing to set. The variable is absent, so the flag is off. Merging to `main` deploys it.
- **Edge function (Supabase):** `.github/workflows/deploy-supabase-functions.yml` runs `supabase functions deploy --project-ref qvntwqnzvspoisaglgpp`
  on every push to `main` that touches `supabase/functions/**`. Merging this PR therefore deploys the new worker automatically
  (needs the repo secret `SUPABASE_ACCESS_TOKEN`, already used by that workflow). The secret `PAID_PLANS_ENABLED` is **not** set,
  so the worker is off, no manual step. To deploy by hand: `supabase functions deploy generate-trip-worker --project-ref qvntwqnzvspoisaglgpp`.
- **Order:** merge, wait for both the Vercel production deployment and the "Deploy Supabase Edge Functions" run to be green.
  Until the worker run finishes, a long (async) trip would still charge one credit on completion; harmless (credits are
  not enforced any more), but check the run.

## How to bring paid plans back

Both sides, same name:

```sh
vercel env add PAID_PLANS_ENABLED production      # value: true   (then redeploy)
supabase secrets set PAID_PLANS_ENABLED=true --project-ref qvntwqnzvspoisaglgpp
```

Then the UI that was removed by the later PRs has to be restored too (pricing page, header quota, paywall); the flag only
controls the server.
