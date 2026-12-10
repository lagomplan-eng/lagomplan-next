/**
 * POST /api/hotels/event — section_open / outbound_click from the hotel guide, and (Livin guides only) scan = one open of the guide.
 * Accepts only the codes of APPROVED hotels and whitelisted section ids (content/guia/hotel/config.ts),
 * rate limited. Stores hotel_id, event_type, section, lang and a timestamp — nothing about the guest. A tap on a place's link
 * also stores which place (a known id from our own content) and where in the guide (a fixed list); both optional.
 * Opening a mood, zone tab or plan is a section_open whose section is mood | zone | plan and whose source is the id.
 */
import { NextRequest, NextResponse } from 'next/server'
import { hotelsDb } from '../../../../lib/hotels/db'
import { parseHotelEvent } from '../../../../lib/hotels/events'
import { allow, clientKey } from '../../../../lib/hotels/ratelimit'
import { isBotUserAgent } from '../../../../lib/hotels/bots'
import { isOpenKind } from '../../../../content/guia/hotel/places'
import { isLivinCode } from '../../../../lib/hotels/livin'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store' // never serve a hotel lookup from the Data Cache (see lib/hotels/db.ts)
export const revalidate = 0
const NO_CONTENT = () => new NextResponse(null, { status: 204 })

export async function POST(req: NextRequest) {
  if (!allow(clientKey(req.headers, 'hotel-event'), 90, 60 * 1000)) return new NextResponse(null, { status: 429 })
  let body: unknown
  try { body = JSON.parse(await req.text()) } catch { return new NextResponse(null, { status: 400 }) }
  const ev = parseHotelEvent(body)
  if (!ev) return new NextResponse(null, { status: 400 })
  // An open (mood, zone, plan) from a crawler or monitor that runs the page's script counts for nothing.
  if (ev.type === 'section_open' && isOpenKind(ev.section) && isBotUserAgent(req.headers.get('user-agent'))) return NO_CONTENT()

  // A scan (an open of a guide with no QR redirect) and an insider tap exist only for the Livin guides; the codes of the hotels stay theirs.
  const livinOnly = ev.type === 'scan' || ev.section === 'insider'
  if (livinOnly && !isLivinCode(ev.code)) return NO_CONTENT()
  if (ev.type === 'scan') {
    // Same rule as /g/{code}: crawlers, link-preview fetchers and prefetches that run the page's script are not an open.
    const purpose = `${req.headers.get('purpose') ?? ''} ${req.headers.get('sec-purpose') ?? ''} ${req.headers.get('x-moz') ?? ''}`
    if (isBotUserAgent(req.headers.get('user-agent')) || /prefetch|prerender/i.test(purpose)) return NO_CONTENT()
  }

  const db = hotelsDb()
  const { data: hotel } = await db.from('hotel_partners').select('id').eq('code', ev.code).eq('status', 'approved').maybeSingle()
  if (!hotel) return NO_CONTENT() // unknown / paused hotel: acknowledge, store nothing
  const base = { hotel_id: hotel.id, event_type: ev.type, ...(ev.type === 'scan' ? {} : { section: ev.section }), lang: ev.lang }
  const withPlace = ev.place || ev.source ? { ...base, ...(ev.place ? { place: ev.place } : {}), ...(ev.source ? { source: ev.source } : {}) } : null
  let { error } = await db.from('hotel_guide_events').insert(withPlace ?? base)
  // Code live before the place/source migration is applied: keep the click, drop the two details (never lose the event).
  if (error && withPlace && ev.type === 'outbound_click' && (error.code === 'PGRST204' || error.code === '42703')) ({ error } = await db.from('hotel_guide_events').insert(base))
  if (error) console.error('[hotels/event] insert failed:', error.code)
  return NO_CONTENT()
}
