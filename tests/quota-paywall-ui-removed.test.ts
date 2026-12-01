/**
 * Planning is free: the quota and the paywall are gone from the public UI. Stripe/entitlement SERVER code is kept
 * (disabled by PAID_PLANS_ENABLED); only the UI that showed or sold paid trips is removed.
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
const exists = (f: string) => fs.existsSync(path.join(root, f))

for (const f of ['components/layout/CreditsBadge.tsx', 'components/plan/PlanProvider.tsx', 'components/PaywallModal.tsx', 'components/plan/TripLimitReachedModal.tsx', 'components/plan/PaymentPendingOverlay.tsx', 'lib/plan/copy.ts', 'app/api/me/plan/route.ts'])
  ok(`${f} is gone`, !exists(f))

const trip = read('app/[locale]/planner/TripResult.tsx')
ok('TripResult: no paywall, plan credits, limit modal or checkout confirmation left', !/openPaywall|closePaywall|paywallOpen|planCredits|refreshPlanCredits|LimitReached|PaymentPending|checkoutConfirmed|buildPostGenerateToast/.test(trip))
ok('TripResult: no "N / 3 viajes usados" or credit counts in toasts', !/viajes gratis|free trips remaining|viajes disponibles|trips available/.test(trip))
ok('TripResult: after a generation the toast is the plain "Viaje creado"', (trip.match(/'✨ Viaje creado' : '✨ Trip created'/g) ?? []).length === 3)
ok('TripResult: access resolves as soon as auth does', /if \(authedUser === undefined\) return[^\n]*\n\s+setIsAccessResolved\(true\)/.test(trip))

const nav = read('components/layout/Nav.tsx')
ok('Nav: no CreditsBadge, the logged-out link reads "Entrar", the user keeps the initial', !/CreditsBadge/.test(nav) && /\{t\('login'\)\}/.test(nav) && /user\.email\?\.\[0\]/.test(nav))
const es = JSON.parse(read('messages/es.json')), en = JSON.parse(read('messages/en.json'))
ok('nav.login is "Entrar" (es) and "Log in" (en)', es.nav.login === 'Entrar' && en.nav.login === 'Log in')
ok('the layout no longer mounts a PlanProvider', !/PlanProvider/.test(read('app/[locale]/layout.tsx')))
ok('the generate/regenerate handlers keep their 401 login redirect', (trip.match(/genRes\.status === 401/g) ?? []).length >= 3 && /createRes\.status === 401/.test(trip))

// the server side stays, disabled, not deleted
ok('Stripe + entitlement server code is still there', exists('app/api/checkout/route.ts') && exists('app/api/stripe-webhook/route.ts') && exists('lib/entitlements.ts'))

console.log(failed ? `quota-paywall-ui-removed: ${failed} failed` : 'quota-paywall-ui-removed: all passed')
process.exit(failed ? 1 : 0)
