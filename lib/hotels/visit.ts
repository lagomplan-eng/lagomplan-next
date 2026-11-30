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
 * Runs inline in the hotel page's HTML, BEFORE the page's scripts (React, analytics) start: it removes ?v= from the address bar and keeps
 * the id in a window variable (memory only, gone with the page). Doing it this early means the id never reaches the analytics page_view
 * and the cleaning of the address does not make the router fire a second page view. takeVisitFromUrl() below is the same step done
 * from the page's code, for when this script did not run.
 */
export const VISIT_TAKE_SCRIPT = `(function(){try{var u=new URL(location.href);var v=u.searchParams.get('${VISIT_PARAM}');if(v===null)return;u.searchParams.delete('${VISIT_PARAM}');history.replaceState(history.state,'',u.pathname+u.search+u.hash);if(/${VISIT_ID_RE.source}/.test(v))window.__lagomVisit=v}catch(e){}})()`

declare global { interface Window { __lagomVisit?: string } }

/**
 * Browser: take the visit id the redirect left for this page (the inline script above put it in window.__lagomVisit, or it is still
 * in the address as ?v=), validate it and make sure it is gone from the address bar (history.replaceState, same entry, no
 * navigation). Returns the id, or null when there is none or it is malformed. Whatever is in `v` is removed even when invalid.
 */
export function takeVisitFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const early = window.__lagomVisit
  if (early !== undefined) { delete window.__lagomVisit; if (isValidVisitId(early)) return early }
  const u = new URL(window.location.href)
  if (!u.searchParams.has(VISIT_PARAM)) return null
  const v = u.searchParams.get(VISIT_PARAM)
  u.searchParams.delete(VISIT_PARAM)
  try { window.history.replaceState(window.history.state, '', `${u.pathname}${u.search}${u.hash}`) } catch { /* ignore */ }
  return isValidVisitId(v) ? v : null
}
