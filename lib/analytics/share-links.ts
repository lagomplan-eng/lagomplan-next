/**
 * lib/analytics/share-links.ts
 *
 * Builds tagged links for the channels we post in, so every visit lands in GA4 with a clean source/medium.
 *
 *   buildShareLink({ channel: 'instagram', campaign: 'mundial-cdmx' })
 *   → https://lagomplan.com/?utm_source=instagram&utm_medium=social&utm_campaign=mundial-cdmx
 *
 * Hotels and operators get a guide link: for them `ref` is the partner code, and on /guia/* pages ref alone
 * is read as utm_source=<code>, utm_medium=partner_guide (see session-attribution.ts), so no UTMs are added.
 */

import { BASE_URL } from '../seo'

export type ShareChannel = 'hotel' | 'operator' | 'instagram' | 'substack' | 'email' | 'whatsapp'

const CHANNEL_TAGS: Record<Exclude<ShareChannel, 'hotel' | 'operator'>, { utm_source: string; utm_medium: string }> = {
  instagram: { utm_source: 'instagram', utm_medium: 'social' },
  substack: { utm_source: 'substack', utm_medium: 'newsletter' },
  email: { utm_source: 'email', utm_medium: 'email' },
  whatsapp: { utm_source: 'whatsapp', utm_medium: 'messaging' },
}

export interface ShareLinkInput {
  channel: ShareChannel
  /** Path or absolute URL on lagomplan.com. Default: the home page. Hotel / operator links should point at a /guia/... page. */
  path?: string
  /** utm_campaign (social, newsletter, email, whatsapp). Lowercase letters, digits, hyphen and underscore. */
  campaign?: string
  /** Partner code, required for hotel and operator ([a-z0-9-], 2 to 32). */
  ref?: string
  /** Base URL, only for tests. */
  base?: string
}

const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)

export function buildShareLink(input: ShareLinkInput): string {
  const url = new URL(input.path ?? '/', input.base ?? BASE_URL)
  if (input.channel === 'hotel' || input.channel === 'operator') {
    const ref = input.ref ? slug(input.ref) : ''
    if (!/^[a-z0-9-]{2,32}$/.test(ref)) throw new Error(`buildShareLink: ${input.channel} links need a ref of 2-32 chars [a-z0-9-]`)
    url.searchParams.set('ref', ref)
    if (input.campaign) url.searchParams.set('utm_campaign', slug(input.campaign))
    return url.toString()
  }
  const tags = CHANNEL_TAGS[input.channel]
  url.searchParams.set('utm_source', tags.utm_source)
  url.searchParams.set('utm_medium', tags.utm_medium)
  if (input.campaign) url.searchParams.set('utm_campaign', slug(input.campaign))
  return url.toString()
}
