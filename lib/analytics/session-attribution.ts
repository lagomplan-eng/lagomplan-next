/**
 * lib/analytics/session-attribution.ts
 *
 * Session-scoped source attribution for the growth events (sign_up, plan_created, booking_click, guide_open).
 *
 * Reads utm_source / utm_medium / utm_campaign and ref from the landing URL and keeps them in sessionStorage
 * (first-party, gone when the tab session ends) so an event fired several pages later still knows where the
 * visit came from. This sits next to lib/analytics/attribution.ts (first-touch, forever, user property); it does not replace it.
 *
 * Rules:
 *  - A URL that carries any utm_* replaces the stored UTMs (a new campaign click starts a new attribution).
 *  - ?ref=<code> counts ONLY on /guia/* pages (elsewhere ?ref= is used by affiliate links and is ignored).
 *  - A guide ?ref=<code> with no UTM becomes utm_source=<code>, utm_medium=partner_guide.
 */

import { isValidRef, REF_PARAM } from '../outreach/ref'

export interface SessionAttribution {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  /** Guide outreach code, when the session started from /guia/...?ref=<code>. */
  ref?: string
  /** True when utm_source/utm_medium were derived from ref (no UTM in the URL). */
  derived?: boolean
}

export const SESSION_ATTRIBUTION_KEY = 'lagomplan-session-attribution'
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const

export const isGuidePath = (pathname: string): boolean => /^\/guia(\/|$)/.test(pathname)

/** Pure: what a landing URL says about attribution. Returns null when it says nothing. */
export function parseAttribution(url: URL): SessionAttribution | null {
  const out: SessionAttribution = {}
  for (const k of UTM_KEYS) {
    const v = url.searchParams.get(k)
    if (v) out[k] = v.trim().toLowerCase().slice(0, 100)
  }
  const ref = url.searchParams.get(REF_PARAM)
  if (isGuidePath(url.pathname) && isValidRef(ref)) {
    out.ref = ref
    if (!out.utm_source && !out.utm_medium) {
      out.utm_source = ref
      out.utm_medium = 'partner_guide'
      out.derived = true
    }
  }
  return Object.keys(out).length ? out : null
}

function read(): SessionAttribution | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_ATTRIBUTION_KEY)
    return raw ? (JSON.parse(raw) as SessionAttribution) : null
  } catch { return null }
}

/**
 * Captures from the current URL (when it carries something) and returns the session's attribution.
 * Call it on any hit; it is cheap and idempotent.
 */
export function getSessionAttribution(): SessionAttribution {
  if (typeof window === 'undefined') return {}
  const fromUrl = parseAttribution(new URL(window.location.href))
  const stored = read()
  let next = stored ?? {}
  if (fromUrl) {
    const hasUtm = UTM_KEYS.some(k => fromUrl[k]) && !fromUrl.derived
    // New UTMs replace the old attribution; a bare guide ref keeps UTMs already stored unless none exist.
    next = hasUtm ? fromUrl : { ...(stored?.derived ? {} : stored ?? {}), ...fromUrl }
    try { window.sessionStorage.setItem(SESSION_ATTRIBUTION_KEY, JSON.stringify(next)) } catch { /* private mode */ }
  }
  return next
}

/** Params to attach to the growth events: utm_source, utm_medium, utm_campaign, ref (only those present). */
export function attributionParams(): Record<string, string> {
  const a = getSessionAttribution()
  const out: Record<string, string> = {}
  if (a.utm_source) out.utm_source = a.utm_source
  if (a.utm_medium) out.utm_medium = a.utm_medium
  if (a.utm_campaign) out.utm_campaign = a.utm_campaign
  if (a.ref) out.ref = a.ref
  return out
}

/** GA4 traffic-source override for page_view, only when the source was derived from a guide ?ref=. */
export function pageViewCampaignParams(): Record<string, string> {
  const a = getSessionAttribution()
  if (!a.derived || !a.utm_source) return {}
  return { campaign_source: a.utm_source, campaign_medium: a.utm_medium ?? 'partner_guide' }
}
