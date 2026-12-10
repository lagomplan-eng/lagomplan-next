// lib/hotels/livin.ts — Livin as a partner of the same event tables as the hotel guides.
//
// Each Livin guide has ONE row in hotel_partners (supabase/migrations/20261210000000_livin_partner_rows.sql) with the code below, so
// its opens ("scan") and taps ("outbound_click") land in hotel_guide_events and count in the dashboard, the report and the usage
// export like any partner. Nothing here changes what a guest sees on the Livin guides: the page only reports to /api/hotels/event.
// Codes are random, not secret: the events API accepts a scan or an insider tap ONLY for these codes (a hotel's scans stay the QR's).

export const LIVIN_PARTNER_CODES: Readonly<Record<string, string>> = {
  livin_condesa: 'hxkytf7yf4',
  livin_roma: 't9r2gxc5g5',
  livin_polanco: '796frd8dws',
}

export const livinCodeForSlug = (slug: string): string | null => LIVIN_PARTNER_CODES[slug] ?? null
export const isLivinCode = (code: unknown): boolean => typeof code === 'string' && Object.values(LIVIN_PARTNER_CODES).includes(code)

/** Every insider experience on a Livin guide opens WhatsApp with Insider's number (book button and "how to book" link). */
export const INSIDER_WA_PATH = '/525539149062'
