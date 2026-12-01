/**
 * PAID_PLANS_ENABLED kill switch: every place that sells or charges is behind it, default off, and the Stripe code is
 * kept (disabled, not deleted). The worker edge function has its own twin check.
 */
import fs from 'fs'
import path from 'path'

const root = path.join(__dirname, '..')
let failed = 0
function ok(name: string, cond: boolean, detail = '') {
  if (cond) console.log(`ok   ${name}`)
  else { failed++; console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`) }
}
const read = (f: string) => fs.readFileSync(path.join(root, f), 'utf-8')

const flags = read('lib/feature-flags.ts')
ok('the flag is server-side, read at call time, default off', /export function isPaidPlansEnabled\(\): boolean \{\s*return process\.env\.PAID_PLANS_ENABLED === 'true'/.test(flags))

for (const f of ['app/api/checkout/route.ts', 'app/api/checkout/fulfill/route.ts']) {
  const s = read(f)
  ok(`${f} answers 404 paid_plans_disabled before anything else`, /if \(!isPaidPlansEnabled\(\)\) \{\s*return NextResponse\.json\(\{ error: 'paid_plans_disabled' \}, \{ status: 404 \}\)/.test(s) && s.indexOf('isPaidPlansEnabled()') < s.indexOf('getSupabaseServer()'))
  ok(`${f}: the Stripe code is still there`, /new Stripe\(/.test(s))
}
const ent = read('lib/entitlements.ts')
ok('checkGenerationAllowed lets any signed-in user through when off', /if \(!isPaidPlansEnabled\(\)\) \{\s*return \{ allowed: true, userId: user\.id, tier: 'free', remaining: null \}/.test(ent))
ok('consumeOneTrip is a no-op when off', /consumeOneTrip[\s\S]{0,200}if \(!isPaidPlansEnabled\(\)\) return/.test(ent))
ok('getPlanState reports no limit when off', /is_subscriber: true/.test(ent))
ok('the entitlement tiers and Stripe columns are still handled when on', /tier === 'explorer'/.test(ent) && /trips_remaining/.test(ent))

const worker = read('supabase/functions/generate-trip-worker/index.ts')
ok('worker: no credit charge unless PAID_PLANS_ENABLED=true (a Supabase secret)', /async function consumeOneTripIfApplicable[^{]*\{[\s\S]{0,700}Deno\.env\.get\('PAID_PLANS_ENABLED'\) !== 'true'\) return/.test(worker))
ok('the webhook is untouched (honours past payments and cancellations)', /customer\.subscription\.deleted/.test(read('app/api/stripe-webhook/route.ts')) && !/isPaidPlansEnabled/.test(read('app/api/stripe-webhook/route.ts')))
ok('the doc exists with both re-enable steps', (() => { const d = read('docs/product/paid-plans-kill-switch.md'); return /supabase secrets set PAID_PLANS_ENABLED=true/.test(d) && /vercel env add PAID_PLANS_ENABLED/.test(d) })())

console.log(failed ? `paid-plans-kill-switch: ${failed} failed` : 'paid-plans-kill-switch: all passed')
process.exit(failed ? 1 : 0)
