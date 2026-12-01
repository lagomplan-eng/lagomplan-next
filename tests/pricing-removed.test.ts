/**
 * The pricing page and every paid-plan copy are gone from the public product; old links redirect to the planner.
 * Server-side Stripe code stays (disabled by PAID_PLANS_ENABLED). The anonymous daily cap is disclosed in the privacy page.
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

ok('the pricing page and the checkout button are gone', !exists('app/[locale]/pricing/page.tsx') && !exists('components/pricing/CheckoutButton.tsx'))
ok('/pricing is not a route any more (i18n, routes, sitemap, footer)', !/'\/pricing'/.test(read('i18n.ts')) && !/pricing:/.test(read('lib/routes.ts')) && !/'pricing'/.test(read('app/sitemap.ts')) && !/pricing/.test(read('components/layout/Footer.tsx')))

const cfg = read('next.config.mjs')
for (const [src, dst] of [['/es/precios', '/es/planificador'], ['/en/pricing', '/en/planner'], ['/es/pricing', '/es/planificador'], ['/en/precios', '/en/planner'], ['/precios', '/es/planificador'], ['/pricing', '/en/planner']])
  ok(`permanent redirect ${src} to ${dst}`, new RegExp(`source: '${src}',\\s+destination: '${dst}',\\s+permanent: true`).test(cfg))

const es = JSON.parse(read('messages/es.json')), en = JSON.parse(read('messages/en.json'))
const all = (m: unknown): string[] => typeof m === 'string' ? [m] : m && typeof m === 'object' ? Object.values(m).flatMap(all) : []
for (const [l, m] of [['es', es], ['en', en]] as const) {
  ok(`${l}: no pricing or explorer namespace`, !('pricing' in m) && !('explorer' in m))
  ok(`${l}: no footer pricing link label`, !('pricing' in (m.footer?.links ?? {})))
  ok(`${l}: no copy about Explorer, unlocking, or a quota of free plans`, !all(m).some(s => /Explorer|Desbloquea m|Unlock more|primeros \{count\}|first \{count\}|primer plan es completamente|first plan is completely/i.test(s)))
}
ok('the planner form note is the agreed copy (es)', es.form.freeNote === 'Gratis. Crea tu cuenta para guardar, compartir o planear viajes de 7 días o más.')
ok('the planner form note is the agreed copy (en)', en.form.freeNote === 'Free. Create your account to save, share, or plan trips of 7 days or more.')
ok('HeroForm no longer passes a trip count', !/FREE_TRIPS_LIMIT/.test(read('components/forms/HeroForm.tsx')) && /t\('freeNote'\)/.test(read('components/forms/HeroForm.tsx')))

const priv = read('app/[locale]/privacy/page.tsx')
ok('privacy: the daily cap is disclosed (random cookie id + salted day-rotating IP hash, raw IP not stored)', /resumen cifrado de la dirección IP/.test(priv) && /No guardamos la dirección IP en sí/.test(priv))
ok('privacy: the cookie table lists lp_anon_id', /lp_anon_id/.test(priv))

ok('Stripe server code and routes are still there', exists('app/api/checkout/route.ts') && exists('app/api/stripe-webhook/route.ts') && exists('lib/entitlements.ts'))

console.log(failed ? `pricing-removed: ${failed} failed` : 'pricing-removed: all passed')
process.exit(failed ? 1 : 0)
