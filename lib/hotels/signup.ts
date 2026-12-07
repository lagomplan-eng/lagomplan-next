// lib/hotels/signup.ts — validation of the hotel signup form. Pure.
import { isHotelZone, type HotelZone } from '../../content/guia/hotel/zones'
import { isValidRef } from '../outreach/ref'

export type PartnerType = 'hotel' | 'operator'
export const isPartnerType = (v: unknown): v is PartnerType => v === 'hotel' || v === 'operator'

export interface SignupInput {
  hotelName: string
  zone: HotelZone | null          // null = "my hotel is in another zone" (waitlist)
  requestedZone: string | null    // the neighborhood they typed, only for the waitlist
  contactName: string
  email: string
  mapsUrl: string | null
  contactPhone: string         // required: WhatsApp or phone
  rooms: number | null         // required for hotels: number of rooms (null for operators)
  partnerType: PartnerType
  units: number | null         // required for operators: number of units (null for hotels)
  neighborhoods: string[] | null // operators: every zone they picked ('condesa' | 'roma' | 'polanco' | 'other')
  refCode: string | null       // outreach code from ?ref=, same rules as /guia/* (2-32 of a-z 0-9 -)
  contactRole: string | null   // optional: role of the contact at the hotel
  lang: 'es' | 'en'
}

export type SignupResult =
  | { ok: true; value: SignupInput }
  | { ok: false; error: string }
  | { ok: 'bot' }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export function validateSignup(body: unknown, now = Date.now()): SignupResult {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>

  // Abuse protection. A honeypot field real people never see: a bot gets a silent success, nothing stored.
  if (clean(b.website, 200) !== '') return { ok: 'bot' }
  // A form submitted less than 3 s after it opened is probably a script, but it can also be a fast person with a
  // browser autofill: say so, so they can try again (this is NOT shown as a success).
  const opened = Number(b.openedAt)
  if (!Number.isFinite(opened) || now - opened < 3000) return { ok: false, error: 'too_fast' }

  const lang = b.lang === 'en' ? 'en' : 'es'
  if (!isPartnerType(b.partnerType)) return { ok: false, error: 'partnerType' }
  const partnerType = b.partnerType
  const hotelName = clean(b.hotelName, 160)
  const contactName = clean(b.contactName, 160)
  const email = clean(b.email, 254).toLowerCase()
  if (!hotelName) return { ok: false, error: 'hotelName' }
  if (!contactName) return { ok: false, error: 'contactName' }
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'email' }
  if (b.terms !== true) return { ok: false, error: 'terms' }

  let zone: HotelZone | null = null
  let requestedZone: string | null = null
  let neighborhoods: string[] | null = null
  if (partnerType === 'operator') {
    // Several zones are allowed. The first supported one is the primary zone (it drives the guide and the approval);
    // with none supported the sign-up goes to the waitlist, like a hotel in another zone.
    const picked = Array.isArray(b.neighborhoods) ? b.neighborhoods.filter((z): z is string => typeof z === 'string') : []
    neighborhoods = ['condesa', 'roma', 'polanco', 'other'].filter((z) => picked.includes(z))
    if (neighborhoods.length === 0) return { ok: false, error: 'neighborhoods' }
    zone = (neighborhoods.find(isHotelZone) as HotelZone | undefined) ?? null
    if (neighborhoods.includes('other')) {
      requestedZone = clean(b.requestedZone, 120)
      if (!requestedZone) return { ok: false, error: 'requestedZone' }
    }
  } else if (b.zone === 'other') {
    requestedZone = clean(b.requestedZone, 120)
    if (!requestedZone) return { ok: false, error: 'requestedZone' }
  } else if (isHotelZone(b.zone)) {
    zone = b.zone
  } else {
    return { ok: false, error: 'zone' }
  }

  let mapsUrl: string | null = null
  const rawMaps = clean(b.mapsUrl, 500)
  if (rawMaps) {
    try {
      const u = new URL(rawMaps)
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return { ok: false, error: 'mapsUrl' }
      mapsUrl = u.toString()
    } catch {
      return { ok: false, error: 'mapsUrl' }
    }
  }

  // Required: WhatsApp or phone, and number of rooms (the table keeps both nullable for rows created before this).
  const contactPhone = clean(b.contactPhone, 40)
  if (!/^[+\d][\d\s().-]{5,39}$/.test(contactPhone)) return { ok: false, error: 'contactPhone' }

  let rooms: number | null = null
  let units: number | null = null
  if (partnerType === 'operator') {
    const rawUnits = clean(b.units, 6)
    units = Number(rawUnits)
    if (!/^\d+$/.test(rawUnits) || units < 1 || units > 5000) return { ok: false, error: 'units' }
  } else {
    const rawRooms = clean(b.rooms, 6)
    rooms = Number(rawRooms)
    if (!/^\d+$/.test(rawRooms) || rooms < 1 || rooms > 5000) return { ok: false, error: 'rooms' }
  }

  // Anything that is not a valid outreach code is ignored (not an error).
  const rawRef = typeof b.ref === 'string' ? b.ref.trim() : ''
  const refCode = isValidRef(rawRef) ? rawRef : null

  const contactRole = clean(b.contactRole, 120) || null

  return { ok: true, value: { hotelName, zone, requestedZone, contactName, email, mapsUrl, contactPhone, rooms, partnerType, units, neighborhoods, refCode, contactRole, lang } }
}
