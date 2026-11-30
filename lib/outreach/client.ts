// lib/outreach/client.ts — browser side: tell the server that this page load came from an outreach link. { ref, zone, lang } only.
// No cookie, no storage, no id. The server decides whether it counts (bots, previews and scanners do not).
import type { OutreachOpenInput } from './ref'

export function sendOutreachOpen(e: OutreachOpenInput): void {
  if (typeof window === 'undefined') return
  const body = JSON.stringify(e)
  try {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/guia/open', new Blob([body], { type: 'application/json' }))) return
  } catch { /* fall through */ }
  fetch('/api/guia/open', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
}
