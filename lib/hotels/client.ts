// lib/hotels/client.ts — browser side of the hotel events. No cookies, no guest ids: { code, type, section, lang }, for a tap on a
// place's link which place and where in the guide, and the random id of this page view (lib/hotels/visit.ts) so the events of one
// visit can be tied together. All validated by the server.
export function sendHotelEvent(e: { code: string; type: 'section_open' | 'outbound_click'; section: string; lang: 'es' | 'en'; place?: string; source?: string; visit?: string | null }): void {
  if (typeof window === 'undefined') return
  const { visit, ...rest } = e
  const body = JSON.stringify({ ...rest, ...(visit ? { visit_id: visit } : {}) })
  try {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/hotels/event', new Blob([body], { type: 'application/json' }))) return
  } catch { /* fall through */ }
  fetch('/api/hotels/event', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
}
