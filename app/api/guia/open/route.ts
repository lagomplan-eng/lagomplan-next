/**
 * POST /api/guia/open — one open of an outreach link (/guia/cdmx/{zone}?ref=<code>), sent by the page itself after it loads.
 * Stores code, zone, language, a device:browser bucket (as guide_visits does) and the time. Nothing else about the visitor: no IP,
 * no cookie, no id. Link previews (WhatsApp, iMessage, Slack...) only fetch the HTML and never run the page's script, so they never
 * get here; and a request from a known bot, preview fetcher, email/security scanner or a prefetch is dropped here as well.
 * Always answers 204, so the guide never notices. Without the outreach_opens table nothing is stored.
 */
import { NextRequest, NextResponse } from 'next/server'
import { hotelsDb } from '../../../../lib/hotels/db'
import { isBotUserAgent } from '../../../../lib/hotels/bots'
import { allow, clientKey } from '../../../../lib/hotels/ratelimit'
import { HOTEL_ZONES } from '../../../../content/guia/hotel/zones'
import { isLinkScannerUserAgent, isValidRef } from '../../../../lib/outreach/ref'
import { summarizeUserAgent } from '../../../../lib/guia/visit'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const revalidate = 0
const NO_CONTENT = () => new NextResponse(null, { status: 204 })

export async function POST(req: NextRequest) {
  if (!allow(clientKey(req.headers, 'outreach-open'), 60, 60 * 1000)) return new NextResponse(null, { status: 429 })
  let b: Record<string, unknown>
  try { const j = JSON.parse(await req.text()); if (!j || typeof j !== 'object') return NO_CONTENT(); b = j } catch { return NO_CONTENT() }
  if (!isValidRef(b.ref)) return NO_CONTENT()
  if (typeof b.zone !== 'string' || !(HOTEL_ZONES as readonly string[]).includes(b.zone)) return NO_CONTENT()
  if (b.lang !== 'es' && b.lang !== 'en') return NO_CONTENT()

  const ua = req.headers.get('user-agent')
  if (isBotUserAgent(ua) || isLinkScannerUserAgent(ua)) return NO_CONTENT()
  const purpose = `${req.headers.get('purpose') ?? ''} ${req.headers.get('sec-purpose') ?? ''} ${req.headers.get('x-moz') ?? ''}`
  if (/prefetch|prerender/i.test(purpose)) return NO_CONTENT()

  const { error } = await hotelsDb().from('outreach_opens').insert({ code: b.ref, zone: b.zone, lang: b.lang, ua_summary: summarizeUserAgent(ua ?? '') })
  if (error) console.error('[guia/open] insert failed:', error.code)
  return NO_CONTENT()
}
