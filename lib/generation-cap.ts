/**
 * lib/generation-cap.ts
 *
 * The invisible abuse cap on trip generation: 20 new trips/day per account, 5/day without an account. It is not a
 * product limit and the UI never shows a counter; it only answers a calm 429 if somebody hits it.
 *
 * Anonymous visitors are counted two ways at once, so clearing cookies is not enough to dodge it:
 *   - a random cookie id (`lp_anon_id`, httpOnly): 5/day
 *   - a salted IP hash: a higher number (CAP_ANON_IP) because several people can share one address (office, campus, mobile
 *     carrier). The hash is an HMAC of the IP together with the day, keyed with a server secret, so the raw IP is never
 *     stored and the hash cannot be linked from one day to the next.
 *
 * Counting is one atomic SQL function (supabase/migrations/20261202000000_generation_usage_daily_cap.sql).
 * Fail-open: if the counter cannot be reached, the request goes through (and is logged); a broken counter must not stop
 * anyone from planning.
 */
import { createHmac, randomUUID } from 'crypto'
import type { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from './supabase/server'

export const CAP_USER = 20
export const CAP_ANON = 5
/** Per salted IP hash, per day. Higher than CAP_ANON on purpose (shared addresses). */
export const CAP_ANON_IP = 20

export const ANON_COOKIE_ID = 'lp_anon_id'
const ANON_COOKIE_MAX_AGE = 60 * 60 * 24 * 400

type Lang = 'es' | 'en'

/** The calm message shown when the cap is hit. */
export function capMessage(lang: Lang, signedIn: boolean): string {
  if (lang === 'en') {
    return signedIn
      ? "You've planned a lot of trips today. Come back tomorrow and we'll keep planning."
      : "You've planned several trips today. Create a free account to keep going, or come back tomorrow."
  }
  return signedIn
    ? 'Hoy ya planeaste muchos viajes. Vuelve mañana y seguimos planeando.'
    : 'Hoy ya planeaste varios viajes. Crea tu cuenta gratis para seguir, o vuelve mañana.'
}

/** Language of the request: the body's `lang` / `locale`, else Accept-Language, else Spanish. */
export function requestLang(req: NextRequest, body: unknown): Lang {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  const v = String(b.lang ?? b.locale ?? '').toLowerCase()
  if (v.startsWith('en')) return 'en'
  if (v.startsWith('es')) return 'es'
  return (req.headers.get('accept-language') ?? '').toLowerCase().startsWith('en') ? 'en' : 'es'
}

/** The client IP (Vercel sets x-forwarded-for; the first entry is the client). Never stored: only hashed. */
function clientIp(req: NextRequest): string | null {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim() || null
  return req.headers.get('x-real-ip')
}

/** Mexico City calendar day, the same day the SQL function counts in. */
function todayKey(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now)
}

/** HMAC(salt, day + ip), hex, 32 chars. Day-rotating, so yesterday's hash says nothing about today's. */
export function hashIp(ip: string, day: string, salt: string): string {
  return createHmac('sha256', salt).update(`${day}|${ip}`).digest('hex').slice(0, 32)
}

function saltOrNull(): string | null {
  return process.env.ANON_CAP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || null
}

/** Seconds until the next Mexico City midnight (for Retry-After). */
function secondsUntilReset(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Mexico_City', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(now)
  const g = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0)
  return Math.max(60, 86400 - (g('hour') % 24) * 3600 - g('minute') * 60 - g('second'))
}

/** Takes one slot for `subject`. true = allowed. Fail-open on any error. */
async function take(subject: string, limit: number): Promise<boolean> {
  try {
    const { data, error } = await (getSupabaseAdmin() as any).rpc('consume_generation_slot', { p_subject: subject, p_limit: limit })
    if (error) { console.error('[generation-cap] counter error (fail-open):', error.message); return true }
    return data !== -1
  } catch (e) {
    console.error('[generation-cap] counter unreachable (fail-open):', e instanceof Error ? e.message : e)
    return true
  }
}

export type CapResult = { allowed: boolean; retryAfter: number; anonCookieId?: string }

/** An account: 20 new trips per day. */
export async function consumeUserSlot(userId: string): Promise<CapResult> {
  return (await take(`u:${userId}`, CAP_USER)) ? { allowed: true, retryAfter: 0 } : { allowed: false, retryAfter: secondsUntilReset() }
}

/**
 * Without an account: 5 per day by cookie id and CAP_ANON_IP per day by salted IP hash.
 * `anonCookieId` is returned when a new cookie id was minted, so the caller sets it on its response.
 */
export async function consumeAnonSlot(req: NextRequest): Promise<CapResult> {
  const existing = req.cookies.get(ANON_COOKIE_ID)?.value
  const cookieId = existing && /^[0-9a-f-]{20,40}$/i.test(existing) ? existing : randomUUID()
  const minted = cookieId !== existing ? cookieId : undefined

  const ip = clientIp(req)
  const salt = saltOrNull()
  if (ip && salt) {
    if (!(await take(`ip:${hashIp(ip, todayKey(), salt)}`, CAP_ANON_IP))) return { allowed: false, retryAfter: secondsUntilReset() }
  }
  if (!(await take(`c:${cookieId}`, CAP_ANON))) return { allowed: false, retryAfter: secondsUntilReset() }
  return minted ? { allowed: true, retryAfter: 0, anonCookieId: minted } : { allowed: true, retryAfter: 0 }
}

/** Sets the anonymous cookie id on a response (httpOnly, a random id: no personal data). */
export function setAnonCookie(res: NextResponse, id: string): void {
  res.cookies.set(ANON_COOKIE_ID, id, { maxAge: ANON_COOKIE_MAX_AGE, httpOnly: true, sameSite: 'lax', path: '/' })
}

/** The 429 body. `error` and `message` both carry the calm text: the sync and the async client paths read different keys. */
export function capBody(lang: Lang, signedIn: boolean) {
  const message = capMessage(lang, signedIn)
  return { ok: false as const, code: 'daily_cap', message, error: message }
}
