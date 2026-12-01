/**
 * The daily cap is wired where trips are created, the lifetime anonymous limit is gone, the table is closed to clients,
 * and the client shows the calm message instead of a generic error.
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

const sync = read('app/api/generate-trip/route.ts')
ok('sync route: signed-in new trips take a user slot, 429 with Retry-After', /consumeUserSlot\(user\.id\)/.test(sync) && /status: 429/.test(sync) && /Retry-After/.test(sync))
ok('sync route: the slot is taken only for NEW trips (not regenerations)', /else \{[\s\S]*checkGenerationAllowed\(\)[\s\S]*consumeUserSlot\(user\.id\)/.test(sync))
ok('sync route: anonymous visitors take an anonymous slot (cookie id + salted IP hash)', /consumeAnonSlot\(req\)/.test(sync))
ok('sync route: the lifetime anonymous limit and its cookie are gone', !/ANON_TRIP_LIMIT|anon_gen_count|anon_limit_reached/.test(sync))
ok('sync route: the anonymous cookie id is set on the response', /setAnonCookie\(response, newAnonCookieId\)/.test(sync))

const jobs = read('app/api/trips/jobs/route.ts')
ok('jobs route: a user slot is taken after the dedupe, for new trips only', /Entitlement gate[\s\S]*consumeUserSlot\(user\.id\)/.test(jobs) && jobs.indexOf('deduped') < jobs.lastIndexOf('consumeUserSlot'))
ok('jobs route: 429 with the calm body', /capBody\(requestLang\(req, body\), true\)[\s\S]{0,80}status: 429/.test(jobs))
ok('ANON_TRIP_LIMIT no longer exists', !/ANON_TRIP_LIMIT/.test(read('lib/plan/limits.ts')))

const lib = read('lib/generation-cap.ts')
ok('numbers: 20 per account, 5 per anonymous cookie', /CAP_USER = 20/.test(lib) && /CAP_ANON = 5/.test(lib))
ok('the raw IP is only ever hashed (HMAC with a salt and the day)', /createHmac\('sha256', salt\)\.update\(`\$\{day\}\|\$\{ip\}`\)/.test(lib) && !/p_subject: `ip:\$\{ip\}`|`ip:\$\{ip\}`/.test(lib))
ok('fail-open on counter errors', (lib.match(/fail-open/g) ?? []).length >= 2)

const sql = read('supabase/migrations/20261202000000_generation_usage_daily_cap.sql')
ok('migration: RLS on, no client access, function only for service_role', /ENABLE ROW LEVEL SECURITY/.test(sql) && /REVOKE ALL ON TABLE public\.generation_usage FROM anon, authenticated/.test(sql) && /GRANT EXECUTE ON FUNCTION public\.consume_generation_slot\(text, integer\) TO service_role/.test(sql) && /FROM PUBLIC, anon, authenticated/.test(sql))
ok('migration: atomic upsert with the limit in the WHERE of the conflict update', /ON CONFLICT \(day, subject\) DO UPDATE SET count = g\.count \+ 1\s+WHERE g\.count < p_limit/.test(sql))

ok('client: the hook classifies 429 as "cap" and the surface shows its message', /status === 429\) return \{ kind: 'cap'/.test(read('hooks/useTripGeneration.ts')) && /error\?\.kind === 'cap' && error\.message/.test(read('components/generation/GenerationSurface.tsx')))

console.log(failed ? `daily-cap-wiring: ${failed} failed` : 'daily-cap-wiring: all passed')
process.exit(failed ? 1 : 0)
