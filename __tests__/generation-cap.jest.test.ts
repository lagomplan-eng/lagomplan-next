/**
 * The invisible daily abuse cap (lib/generation-cap.ts): 20/day per account, 5/day per anonymous cookie id, a salted
 * day-rotating IP hash as a backstop; the raw IP is never stored; fail-open when the counter is unreachable.
 */
const rpc = jest.fn()
jest.mock('../lib/supabase/server', () => ({ getSupabaseAdmin: () => ({ rpc }) }))

import { CAP_ANON, CAP_ANON_IP, CAP_USER, ANON_COOKIE_ID, capBody, capMessage, consumeAnonSlot, consumeUserSlot, hashIp, requestLang } from '../lib/generation-cap'

function req(opts: { ip?: string; cookie?: string; acceptLanguage?: string } = {}) {
  return {
    headers: { get: (k: string) => ({ 'x-forwarded-for': opts.ip ? `${opts.ip}, 10.0.0.1` : null, 'accept-language': opts.acceptLanguage ?? null } as Record<string, string | null>)[k.toLowerCase()] ?? null },
    cookies: { get: (k: string) => (k === ANON_COOKIE_ID && opts.cookie ? { value: opts.cookie } : undefined) },
  } as any
}

/** A counter that behaves like the SQL function: returns -1 once a subject is at its limit. */
function fakeCounter() {
  const used = new Map<string, number>()
  rpc.mockImplementation(async (_fn: string, { p_subject, p_limit }: { p_subject: string; p_limit: number }) => {
    const n = (used.get(p_subject) ?? 0) + 1
    if (n > p_limit) return { data: -1, error: null }
    used.set(p_subject, n)
    return { data: n, error: null }
  })
  return used
}

beforeEach(() => { rpc.mockReset(); process.env.ANON_CAP_SALT = 'test-salt' })

test('the numbers: 20 per account, 5 per anonymous cookie', () => {
  expect(CAP_USER).toBe(20)
  expect(CAP_ANON).toBe(5)
  expect(CAP_ANON_IP).toBeGreaterThanOrEqual(CAP_ANON)
})

test('an account gets 20 trips a day, the 21st is refused; another account is unaffected', async () => {
  fakeCounter()
  for (let i = 0; i < 20; i++) expect((await consumeUserSlot('user-a')).allowed).toBe(true)
  const refused = await consumeUserSlot('user-a')
  expect(refused.allowed).toBe(false)
  expect(refused.retryAfter).toBeGreaterThanOrEqual(60)
  expect(refused.retryAfter).toBeLessThanOrEqual(86400)
  expect((await consumeUserSlot('user-b')).allowed).toBe(true)
})

test('an anonymous visitor gets 5 a day by cookie id, the 6th is refused', async () => {
  fakeCounter()
  const cookie = '11111111-2222-3333-4444-555555555555'
  for (let i = 0; i < 5; i++) expect((await consumeAnonSlot(req({ ip: '203.0.113.7', cookie }))).allowed).toBe(true)
  expect((await consumeAnonSlot(req({ ip: '203.0.113.7', cookie }))).allowed).toBe(false)
})

test('clearing cookies does not reset the cap: the IP backstop still counts (higher, for shared addresses)', async () => {
  fakeCounter()
  let allowed = 0
  for (let i = 0; i < 30; i++) if ((await consumeAnonSlot(req({ ip: '203.0.113.9' }))).allowed) allowed++   // a new cookie each time
  expect(allowed).toBe(CAP_ANON_IP)
})

test('a visitor with no cookie gets a new random id to set, and one with a cookie keeps it', async () => {
  fakeCounter()
  const first = await consumeAnonSlot(req({ ip: '203.0.113.1' }))
  expect(first.anonCookieId).toMatch(/^[0-9a-f-]{36}$/)
  const again = await consumeAnonSlot(req({ ip: '203.0.113.1', cookie: first.anonCookieId }))
  expect(again.anonCookieId).toBeUndefined()
})

test('the raw IP is never sent to the database; only a salted hash is', async () => {
  fakeCounter()
  await consumeAnonSlot(req({ ip: '203.0.113.77', cookie: '11111111-2222-3333-4444-555555555555' }))
  const subjects = rpc.mock.calls.map(c => c[1].p_subject as string)
  expect(subjects.some(s => s.startsWith('ip:'))).toBe(true)
  expect(subjects.join('|')).not.toContain('203.0.113.77')
})

test('the IP hash depends on the salt and rotates every day (not linkable across days)', () => {
  const a = hashIp('203.0.113.5', '2026-12-02', 'salt')
  expect(a).toMatch(/^[0-9a-f]{32}$/)
  expect(hashIp('203.0.113.5', '2026-12-02', 'salt')).toBe(a)
  expect(hashIp('203.0.113.5', '2026-12-03', 'salt')).not.toBe(a)
  expect(hashIp('203.0.113.5', '2026-12-02', 'other-salt')).not.toBe(a)
  expect(hashIp('203.0.113.6', '2026-12-02', 'salt')).not.toBe(a)
})

test('without any salt the IP backstop is skipped rather than storing something weak', async () => {
  delete process.env.ANON_CAP_SALT; delete process.env.SUPABASE_SERVICE_ROLE_KEY
  fakeCounter()
  await consumeAnonSlot(req({ ip: '203.0.113.5', cookie: '11111111-2222-3333-4444-555555555555' }))
  expect(rpc.mock.calls.every(c => !String(c[1].p_subject).startsWith('ip:'))).toBe(true)
})

test('fail-open: if the counter errors or is unreachable, nobody is blocked', async () => {
  rpc.mockResolvedValueOnce({ data: null, error: { message: 'boom' } })
  expect((await consumeUserSlot('u')).allowed).toBe(true)
  rpc.mockRejectedValueOnce(new Error('network'))
  expect((await consumeUserSlot('u')).allowed).toBe(true)
})

test('the message is calm, bilingual, and tells an anonymous visitor about the free account', () => {
  expect(capMessage('es', true)).toBe('Hoy ya planeaste muchos viajes. Vuelve mañana y seguimos planeando.')
  expect(capMessage('en', true)).toMatch(/Come back tomorrow/)
  expect(capMessage('es', false)).toMatch(/Crea tu cuenta gratis/)
  expect(capMessage('en', false)).toMatch(/free account/)
  const b = capBody('es', true)
  expect(b).toMatchObject({ ok: false, code: 'daily_cap' })
  expect(b.error).toBe(b.message)   // the sync client reads `error`, the async one reads `message`
})

test('language: body first, then Accept-Language, default Spanish', () => {
  expect(requestLang(req({ acceptLanguage: 'en-US,en;q=0.9' }), {})).toBe('en')
  expect(requestLang(req({ acceptLanguage: 'en-US' }), { lang: 'es' })).toBe('es')
  expect(requestLang(req(), { locale: 'en' })).toBe('en')
  expect(requestLang(req(), null)).toBe('es')
})
