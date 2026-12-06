/**
 * lib/analytics/booking.ts
 *
 * booking_click: one GA4 event for every outbound booking / affiliate click, fired ALONGSIDE the older
 * per-surface events (affiliate_clicked, partner_link_click, planner_hotel_clicked), which stay as they are.
 *
 * Params: category (hotel | activity | restaurant | transport | other), destination_domain, ref (when the
 * session came from a guide ?ref=), utm_* (session attribution), surface.
 */

import { gaTrack } from './ga'
import { attributionParams } from './session-attribution'

export type BookingCategory = 'hotel' | 'activity' | 'restaurant' | 'transport' | 'other'

const CATEGORY_ALIASES: Record<string, BookingCategory> = {
  hotel: 'hotel', hotels: 'hotel', lodging: 'hotel', accommodation: 'hotel', stay: 'hotel', hotel_booking: 'hotel',
  activity: 'activity', activities: 'activity', tour: 'activity', tours: 'activity', experience: 'activity',
  attraction: 'activity', gyg_experience: 'activity', massage_book: 'activity', excursion: 'activity',
  restaurant: 'restaurant', restaurants: 'restaurant', food: 'restaurant', dining: 'restaurant', chef_take_a_chef: 'restaurant', chef_whatsapp: 'restaurant',
  transport: 'transport', transportation: 'transport', flight: 'transport', flights: 'transport', car: 'transport',
  transfer: 'transport', bus: 'transport', train: 'transport', rental: 'transport',
}

export function normalizeBookingCategory(raw: string | null | undefined): BookingCategory {
  return CATEGORY_ALIASES[(raw ?? '').trim().toLowerCase()] ?? 'other'
}

/** Hostname without "www.", or the fallback (a provider slug) when the URL is missing or unparseable. */
export function destinationDomain(href: string | null | undefined, fallback?: string): string {
  if (href) {
    try { return new URL(href, 'https://x.invalid').hostname.replace(/^www\./, '') } catch { /* fall through */ }
  }
  return fallback || 'unknown'
}

export function trackBookingClick(p: { href?: string | null; category?: string | null; provider?: string; surface?: string }): void {
  gaTrack('booking_click', {
    category: normalizeBookingCategory(p.category),
    destination_domain: destinationDomain(p.href, p.provider),
    ...(p.surface ? { surface: p.surface } : {}),
    ...attributionParams(),
  })
}
