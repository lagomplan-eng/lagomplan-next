/**
 * lib/analytics/signup.ts
 *
 * sign_up fires ONCE per new account.
 *
 *  - Email form: SignupForm fires it at submit (the account exists as soon as Supabase accepts it) and calls markSignUpTracked.
 *  - OAuth / magic link / auto-confirm: there is no form submit, so AuthEventsBridge calls trackSignUpIfNew when a session starts.
 *    The account counts as new when it was created in the last 2 minutes; an old account signing in is a login, not a sign_up.
 *
 * A per-user localStorage marker keeps either path from counting the same account twice.
 */

import { events } from './events'

const MARK_PREFIX = 'lagomplan-signup-tracked:'
export const NEW_ACCOUNT_WINDOW_MS = 2 * 60 * 1000

export function isSignUpTracked(userId: string): boolean {
  try { return window.localStorage.getItem(MARK_PREFIX + userId) === '1' } catch { return false }
}

export function markSignUpTracked(userId: string): void {
  try { window.localStorage.setItem(MARK_PREFIX + userId, '1') } catch { /* private mode */ }
}

/** Pure: is this account new enough to count as just created? */
export function isNewAccount(createdAt: string | undefined, now = Date.now()): boolean {
  const t = createdAt ? Date.parse(createdAt) : NaN
  return Number.isFinite(t) && now - t >= -60_000 && now - t <= NEW_ACCOUNT_WINDOW_MS
}

export function trackSignUpIfNew(user: { id: string; created_at?: string; app_metadata?: { provider?: string } }): boolean {
  if (typeof window === 'undefined') return false
  if (!isNewAccount(user.created_at) || isSignUpTracked(user.id)) return false
  markSignUpTracked(user.id)
  events.completeRegistration({ method: user.app_metadata?.provider ?? 'unknown' })
  return true
}
