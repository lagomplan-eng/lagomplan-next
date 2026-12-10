// lib/hotels/events.ts — validation of /api/hotels/event bodies. Pure. Accepts only whitelisted ids.
import { HOTEL_OUTBOUND_IDS, HOTEL_SECTION_IDS } from '../../content/guia/hotel/config'
import { HOTEL_OPEN_SOURCES, HOTEL_PLACE_SOURCES, isOpenKind } from '../../content/guia/hotel/places'
import { KNOWN_PLACE_IDS } from '../../content/guia/hotel/place-registry'
import { isValidHotelCode } from './codes'

export interface HotelEventInput {
  code: string
  type: 'scan' | 'section_open' | 'outbound_click'
  /** Empty for a scan (an open of the guide). */
  section: string
  lang: 'es' | 'en'
  /** outbound_click only: the stable id of the place the link belongs to (a known id from our own content). */
  place?: string
  /** outbound_click: where in the guide the tap happened. section_open with section mood | zone | plan: which one was opened. From a fixed list. */
  source?: string
}

/** place and source are optional; when present they must be known values, or the whole event is refused (nothing is stored). */
export function parseHotelEvent(body: unknown): HotelEventInput | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>
  if (!isValidHotelCode(b.code)) return null
  if (b.lang !== 'es' && b.lang !== 'en') return null
  // A scan = one open of a guide that has no QR redirect (the Livin guides). The route only stores it for the Livin codes.
  if (b.type === 'scan') {
    if (b.section !== undefined || b.place !== undefined || b.source !== undefined) return null
    return { code: b.code, type: 'scan', section: '', lang: b.lang }
  }
  // A guest opened a mood panel, a zone tab or a plan: section = the kind, source = the id from a fixed list (nothing else is accepted).
  if (b.type === 'section_open' && isOpenKind(b.section)) {
    if (b.place !== undefined || typeof b.source !== 'string' || !HOTEL_OPEN_SOURCES[b.section].includes(b.source)) return null
    return { code: b.code, type: 'section_open', section: b.section, lang: b.lang, source: b.source }
  }
  if (b.type === 'section_open' && typeof b.section === 'string' && HOTEL_SECTION_IDS.includes(b.section)) {
    if (b.place !== undefined || b.source !== undefined) return null // only a tap on a link has a place and a source
    return { code: b.code, type: 'section_open', section: b.section, lang: b.lang }
  }
  if (b.type === 'outbound_click' && typeof b.section === 'string' && (HOTEL_OUTBOUND_IDS as readonly string[]).includes(b.section)) {
    const out: HotelEventInput = { code: b.code, type: 'outbound_click', section: b.section, lang: b.lang }
    if (b.place !== undefined) {
      if (typeof b.place !== 'string' || !KNOWN_PLACE_IDS.has(b.place)) return null
      out.place = b.place
    }
    if (b.source !== undefined) {
      if (typeof b.source !== 'string' || !HOTEL_PLACE_SOURCES.includes(b.source)) return null
      out.source = b.source
    }
    return out
  }
  return null
}
