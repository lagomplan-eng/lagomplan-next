/** @jest-environment jsdom */
import { parseAttribution, getSessionAttribution, attributionParams, pageViewCampaignParams, SESSION_ATTRIBUTION_KEY } from '../lib/analytics/session-attribution'
import { isBotUserAgent, syncInternalFlag, trafficParams, INTERNAL_STORAGE_KEY } from '../lib/analytics/traffic'
import { buildShareLink } from '../lib/analytics/share-links'
import { normalizeBookingCategory, destinationDomain } from '../lib/analytics/booking'
import { isNewAccount } from '../lib/analytics/signup'

const setUrl = (u: string) => window.history.replaceState({}, '', u)
const calls: any[][] = []
beforeEach(() => {
  window.localStorage.clear(); window.sessionStorage.clear(); calls.length = 0
  ;(window as any).gtag = (...a: any[]) => calls.push(a)
  setUrl('/')
})

describe('session attribution', () => {
  test('UTMs are parsed and kept for the session', () => {
    setUrl('/es?utm_source=Instagram&utm_medium=social&utm_campaign=mundial')
    expect(attributionParams()).toEqual({ utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'mundial' })
    setUrl('/es/planificador')
    expect(attributionParams().utm_source).toBe('instagram')
  })
  test('?ref= on a guide page becomes utm_source=<code>, utm_medium=partner_guide', () => {
    setUrl('/guia/cdmx/condesa?ref=hotel-x')
    expect(attributionParams()).toEqual({ utm_source: 'hotel-x', utm_medium: 'partner_guide', ref: 'hotel-x' })
    expect(pageViewCampaignParams()).toEqual({ campaign_source: 'hotel-x', campaign_medium: 'partner_guide' })
  })
  test('an explicit UTM wins over the ref-derived one', () => {
    setUrl('/guia/cdmx/condesa?ref=hotel-x&utm_source=email&utm_medium=email')
    expect(attributionParams()).toEqual({ utm_source: 'email', utm_medium: 'email', ref: 'hotel-x' })
    expect(pageViewCampaignParams()).toEqual({})
  })
  test('?ref= outside /guia/* is ignored (affiliate links use it)', () => {
    expect(parseAttribution(new URL('https://x.com/es/planificador?ref=lagomplan'))).toBeNull()
    setUrl('/es?ref=lagomplan')
    expect(attributionParams()).toEqual({})
  })
  test('an invalid guide ref is ignored', () => {
    expect(parseAttribution(new URL('https://x.com/guia/a?ref=BAD CODE!'))).toBeNull()
  })
  test('a new campaign click replaces old UTMs; later pages keep them', () => {
    setUrl('/?utm_source=a&utm_medium=b'); getSessionAttribution()
    setUrl('/?utm_source=c&utm_medium=d')
    expect(attributionParams()).toEqual({ utm_source: 'c', utm_medium: 'd' })
    expect(JSON.parse(window.sessionStorage.getItem(SESSION_ATTRIBUTION_KEY)!).utm_source).toBe('c')
  })
})

describe('internal traffic flag', () => {
  test('?internal=1 sets it for later hits, ?internal=0 clears it', () => {
    expect(trafficParams()).toEqual({})
    setUrl('/?internal=1'); expect(trafficParams()).toEqual({ traffic_type: 'internal' })
    setUrl('/es/planificador'); expect(syncInternalFlag()).toBe(true)
    expect(window.localStorage.getItem(INTERNAL_STORAGE_KEY)).toBe('1')
    setUrl('/?internal=0'); expect(trafficParams()).toEqual({})
    setUrl('/other'); expect(syncInternalFlag()).toBe(false)
  })
})

describe('bots', () => {
  test.each(['WhatsApp/2.23.20 A', 'Slackbot-LinkExpanding 1.0', 'facebookexternalhit/1.1', 'Mozilla/5.0 (compatible; Googlebot/2.1)', 'TelegramBot (like TwitterBot)', 'Twitterbot/1.0'])('%s is a bot', ua => expect(isBotUserAgent(ua)).toBe(true))
  test.each(['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36'])('%s is not', ua => expect(isBotUserAgent(ua)).toBe(false))
})

describe('gaTrack', () => {
  test('sends events with traffic_type=internal when flagged, nothing new otherwise; never for bots', async () => {
    const { gaTrack } = await import('../lib/analytics/ga')
    gaTrack('x_event', { a: 1 })
    expect(calls.at(-1)).toEqual(['event', 'x_event', { a: 1 }])
    setUrl('/?internal=1'); gaTrack('x_event', { a: 1 })
    expect(calls.at(-1)).toEqual(['event', 'x_event', { a: 1, traffic_type: 'internal' }])
    calls.length = 0
    Object.defineProperty(window.navigator, 'userAgent', { value: 'WhatsApp/2.23', configurable: true })
    gaTrack('x_event'); expect(calls).toEqual([])
  })
})

describe('events', () => {
  beforeEach(() => Object.defineProperty(window.navigator, 'userAgent', { value: 'Mozilla/5.0 Safari', configurable: true }))
  test('plan_created carries logged_in and ref', async () => {
    const { events } = await import('../lib/analytics/events')
    setUrl('/guia/cdmx/roma?ref=hotel-x'); getSessionAttribution()
    setUrl('/es/planificador')
    events.planCreated({ logged_in: false, trip_id: 't1' })
    expect(calls.at(-1)).toEqual(['event', 'plan_created', expect.objectContaining({ logged_in: false, ref: 'hotel-x', trip_id: 't1', utm_source: 'hotel-x' })])
  })
  test('booking_click fires alongside affiliate_clicked', async () => {
    const { events } = await import('../lib/analytics/events')
    events.affiliateClicked({ provider: 'booking', surface: 'day-block-modal', category: 'tour', href: 'https://www.getyourguide.com/x?ref=lagomplan' })
    const names = calls.map(c => c[1])
    expect(names).toEqual(['affiliate_clicked', 'booking_click'])
    expect(calls[1][2]).toEqual(expect.objectContaining({ category: 'activity', destination_domain: 'getyourguide.com' }))
  })
  test('guide_open carries the ref', async () => {
    const { events } = await import('../lib/analytics/events')
    events.guideOpen({ ref: 'hotel-x', guide: 'cdmx/condesa' })
    expect(calls.at(-1)).toEqual(['event', 'guide_open', expect.objectContaining({ ref: 'hotel-x' })])
  })
  test('sign_up goes through gaTrack with the method', async () => {
    const { events } = await import('../lib/analytics/events')
    events.completeRegistration({ method: 'google' })
    expect(calls.at(-1)).toEqual(['event', 'sign_up', expect.objectContaining({ method: 'google' })])
  })
})

describe('helpers', () => {
  test('booking categories and domains', () => {
    expect(['hotel', 'tour', 'restaurant', 'flight', 'product', undefined].map(normalizeBookingCategory)).toEqual(['hotel', 'activity', 'restaurant', 'transport', 'other', 'other'])
    expect(destinationDomain('https://www.booking.com/hotel/x', 'p')).toBe('booking.com')
    expect(destinationDomain(undefined, 'amazon')).toBe('amazon')
  })
  test('new account window', () => {
    const now = Date.now()
    expect(isNewAccount(new Date(now - 30_000).toISOString(), now)).toBe(true)
    expect(isNewAccount(new Date(now - 3 * 3600_000).toISOString(), now)).toBe(false)
    expect(isNewAccount(undefined, now)).toBe(false)
  })
  test('share links', () => {
    const o = { base: 'https://www.lagomplan.com' }
    expect(buildShareLink({ channel: 'instagram', campaign: 'Mundial CDMX', ...o })).toBe('https://www.lagomplan.com/?utm_source=instagram&utm_medium=social&utm_campaign=mundial-cdmx')
    expect(buildShareLink({ channel: 'whatsapp', path: '/es/planificador', ...o })).toBe('https://www.lagomplan.com/es/planificador?utm_source=whatsapp&utm_medium=messaging')
    expect(buildShareLink({ channel: 'hotel', path: '/guia/cdmx/condesa', ref: 'hotel-x', ...o })).toBe('https://www.lagomplan.com/guia/cdmx/condesa?ref=hotel-x')
    expect(() => buildShareLink({ channel: 'operator', ...o })).toThrow()
    for (const c of ['substack', 'email'] as const) expect(buildShareLink({ channel: c, ...o })).toContain('utm_source=' + c)
  })
})
