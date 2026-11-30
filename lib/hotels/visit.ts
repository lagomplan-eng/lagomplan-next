// lib/hotels/visit.ts — the id of ONE page view of a hotel guide, so the events of the same visit can be tied together.
//
// It identifies a visit, never a guest: random (the browser's CSPRNG), nothing derived from the device, IP or user agent, kept in
// memory only (no cookie, no localStorage, no sessionStorage) and born again on every page load. A reload or a return visit is a new id.
// The scan recorded by /g/{code} before the page loads gets its own copy of the id: /g puts it in the redirect address as ?v=, the
// page takes it and removes it from the address bar at once, so a copied or shared link never carries someone else's visit.
// Used by the free hotel edition and, with the same helper, by the paid edition.

export const VISIT_PARAM = 'v'
/** 24 hex characters = 96 random bits. The API and the database accept exactly this. */
export const VISIT_ID_RE = /^[0-9a-f]{24}$/
export const isValidVisitId = (v: unknown): v is string => typeof v === 'string' && VISIT_ID_RE.test(v)

/** A fresh random visit id (server or browser). Null when no secure random source exists: the event is then sent without one. */
export function newVisitId(): string | null {
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
  if (!c?.getRandomValues) return null
  const b = c.getRandomValues(new Uint8Array(12))
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

/**
 * Browser: take the visit id the redirect left in the address (?v=), validate it and remove it from the address bar straight away
 * (history.replaceState, same entry, no navigation). Returns the id, or null when there is none or it is malformed.
 * Whatever is in `v` is removed even when it is invalid.
 */
export function takeVisitFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const u = new URL(window.location.href)
  if (!u.searchParams.has(VISIT_PARAM)) return null
  const v = u.searchParams.get(VISIT_PARAM)
  u.searchParams.delete(VISIT_PARAM)
  try { window.history.replaceState(window.history.state, '', `${u.pathname}${u.search}${u.hash}`) } catch { /* ignore */ }
  return isValidVisitId(v) ? v : null
}
