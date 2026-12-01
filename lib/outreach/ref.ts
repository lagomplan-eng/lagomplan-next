// lib/outreach/ref.ts — outreach links: /guia/cdmx/{zone}?ref=<code>. One code per hotel we write to; the codes are not registered
// beforehand, any valid one counts. A code names a business, never a person. Pure.
export const REF_PARAM = 'ref'
/** 2 to 32 characters: lowercase letters, digits and hyphens. */
export const REF_RE = /^[a-z0-9-]{2,32}$/
export const isValidRef = (v: unknown): v is string => typeof v === 'string' && REF_RE.test(v)
/** test-… codes are stored but kept out of the main list (so the link can be tried in production). */
export const isTestRef = (code: string) => code.startsWith('test-')

/** Link-preview fetchers and bots are in lib/hotels/bots.ts (isBotUserAgent). These are the email / security scanners that open links. */
const SCANNER_RE = /mimecast|proofpoint|barracuda|safelinks|microsoft office|ms-office|symantec|urlscan|mailscanner|trend ?micro|cloudmark|forcepoint|sophos|fireeye|zscaler|netcraft|virustotal|phishtank|ironport|messagelabs|appriver|vade ?secure|googleimageproxy|yahoomailproxy/i
export function isLinkScannerUserAgent(ua: string | null): boolean { return !!ua && SCANNER_RE.test(ua) }

export interface OutreachOpenInput { ref: string; zone: 'condesa' | 'roma' | 'polanco'; lang: 'es' | 'en' }
