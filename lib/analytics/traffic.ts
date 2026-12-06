/**
 * lib/analytics/traffic.ts
 *
 * Keeps our own traffic and crawlers out of the GA4 numbers.
 *
 * Internal traffic: visiting any page with ?internal=1 stores a first-party flag in localStorage;
 * every later GA hit from that browser carries traffic_type=internal (the GA4 internal-traffic
 * data filter matches on that parameter). ?internal=0 clears it. Nothing is sent to anyone.
 *
 * Bots: link-preview fetchers and crawlers that run JavaScript (WhatsApp, Slack, Facebook, Telegram,
 * Googlebot...) never send GA hits. This is a client-side list on purpose narrower than
 * lib/hotels/bots.ts (server-side): it leaves out "headless" and HTTP-client names, so automated
 * test browsers keep working.
 */

export const INTERNAL_STORAGE_KEY = 'lagomplan-internal'
export const INTERNAL_PARAM = 'internal'

const CLIENT_BOT_RE = new RegExp(
  [
    'bot', 'crawl', 'spider', 'slurp', 'preview', 'facebookexternalhit', 'facebot', 'whatsapp', 'telegram',
    'slack', 'discord', 'skype', 'embedly', 'quora', 'pinterest', 'vkshare', 'lighthouse', 'pagespeed',
    'gtmetrix', 'applebot', 'googleother', 'mediapartners', 'google-read-aloud', 'linkedin', 'twitter',
  ].join('|'),
  'i',
)

/** True for a known crawler / link-preview user agent. An empty UA is not treated as a bot. */
export function isBotUserAgent(ua: string | null | undefined): boolean {
  return !!ua && CLIENT_BOT_RE.test(ua)
}

/** True when this browser should not send GA hits. */
export function isBotClient(): boolean {
  if (typeof navigator === 'undefined') return false
  return isBotUserAgent(navigator.userAgent)
}

/**
 * Applies ?internal=1 / ?internal=0 from the current URL (if present) and returns whether this browser
 * is flagged internal. Safe to call on every hit: it is one localStorage read.
 */
export function syncInternalFlag(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const v = new URL(window.location.href).searchParams.get(INTERNAL_PARAM)
    if (v === '1') window.localStorage.setItem(INTERNAL_STORAGE_KEY, '1')
    else if (v === '0') window.localStorage.removeItem(INTERNAL_STORAGE_KEY)
    return window.localStorage.getItem(INTERNAL_STORAGE_KEY) === '1'
  } catch {
    return false // storage blocked: not flagged
  }
}

/** { traffic_type: 'internal' } for flagged browsers, {} otherwise (so normal events carry nothing new). */
export function trafficParams(): { traffic_type?: 'internal' } {
  return syncInternalFlag() ? { traffic_type: 'internal' } : {}
}
