/**
 * e2e/generation-cap.spec.ts
 *
 * The invisible daily abuse cap against the real SQL function and the real route (no AI is called: the cap answers first).
 * Runs only where the local Supabase (CI) is available: it needs the service role to preload counters.
 */
import { test, expect } from '@playwright/test'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
const local = /127\.0\.0\.1|localhost/.test(url) && !!key

async function rpc(subject: string, limit: number): Promise<number> {
  const res = await fetch(`${url}/rest/v1/rpc/consume_generation_slot`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_subject: subject, p_limit: limit }),
  })
  expect(res.ok).toBe(true)
  return Number(await res.json())
}

test.describe('daily cap', () => {
  test.skip(!local, 'needs the local Supabase (service role) of the CI e2e job')

  test('the counter takes slots atomically and refuses at the limit', async () => {
    const subject = `e2e:${Date.now()}`
    expect([await rpc(subject, 3), await rpc(subject, 3), await rpc(subject, 3), await rpc(subject, 3)]).toEqual([1, 2, 3, -1])
    expect(await rpc(`${subject}:other`, 3)).toBe(1)
  })

  test('the counter table is closed to clients', async () => {
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
    const res = await fetch(`${url}/rest/v1/generation_usage?select=*`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } })
    expect([401, 403]).toContain(res.status)   // permission denied: no policy, no grant
    const fn = await fetch(`${url}/rest/v1/rpc/consume_generation_slot`, { method: 'POST', headers: { apikey: anon, Authorization: `Bearer ${anon}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_subject: 'x', p_limit: 1 }) })
    expect(fn.ok).toBe(false)
  })

  test('an anonymous visitor who used the 5 trips of the day gets a calm 429, in Spanish and English', async ({ request }) => {
    const id = '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'.replace(/^.{8}/, Date.now().toString(16).padStart(8, '0').slice(-8))
    for (let i = 0; i < 5; i++) expect(await rpc(`c:${id}`, 5)).toBe(i + 1)
    const es = await request.post('/api/generate-trip', { headers: { cookie: `lp_anon_id=${id}`, 'content-type': 'application/json' }, data: { destination: 'Oaxaca', lang: 'es' } })
    expect(es.status()).toBe(429)
    expect(Number(es.headers()['retry-after'])).toBeGreaterThan(0)
    const body = await es.json()
    expect(body).toMatchObject({ ok: false, code: 'daily_cap' })
    expect(body.message).toContain('Crea tu cuenta gratis')
    const en = await request.post('/api/generate-trip', { headers: { cookie: `lp_anon_id=${id}`, 'content-type': 'application/json' }, data: { destination: 'Oaxaca', lang: 'en' } })
    expect(en.status()).toBe(429)
    expect((await en.json()).message).toContain('free account')
  })
})
