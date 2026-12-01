/**
 * lib/feature-flags.ts
 *
 * Build-time feature flags. NEXT_PUBLIC_* values are inlined by Next at build, so a
 * change needs a new deployment.
 *
 * NEXT_PUBLIC_FEATURE_SAVED_PLAN=true shows the saved plan on Experiencias and Hoteles
 * ("+ Mi plan" on the cards, the plan bar and the plan panel) and lets the plan_*
 * events fire. Default off: the plan is kept on this device only, and it is hidden
 * until account-based "Guardados" ships. The code stays; the flag only hides it.
 * Read it at call time, never at import, so tests can flip it.
 */
export function isSavedPlanEnabled(): boolean {
  return process.env.NEXT_PUBLIC_FEATURE_SAVED_PLAN === 'true'
}

/**
 * PAID_PLANS_ENABLED=true turns the paid-trips machinery back on (credits, Explorer, checkout). Default OFF: planning is
 * free, nobody is charged and no credit is ever consumed. The Stripe code, routes and tables stay in the repo; this flag
 * only disables them, so Explorer can come back later (travel advisors).
 *
 * SERVER-SIDE (a plain env var, read at call time, never at import). It has a twin in the Supabase edge function
 * `generate-trip-worker` (a Supabase secret of the same name, read with Deno.env). Re-enabling needs BOTH:
 *   vercel env add PAID_PLANS_ENABLED production   (value: true)  + redeploy
 *   supabase secrets set PAID_PLANS_ENABLED=true --project-ref qvntwqnzvspoisaglgpp
 * See docs/product/paid-plans-kill-switch.md.
 */
export function isPaidPlansEnabled(): boolean {
  return process.env.PAID_PLANS_ENABLED === 'true'
}
