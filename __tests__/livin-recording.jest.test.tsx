/**
 * Livin guides report to the hotel event tables (tracking only): one scan per page load, one outbound_click per tap with the
 * "insider" type, under Livin's partner code. Production only, never on /demo, never on the hotel guide. The route stores a scan
 * or an insider tap only for the Livin codes and drops bots.
 */
import { render, act, fireEvent } from '@testing-library/react'
import GuiaClient from '../app/guia/[partner]/GuiaClient'
import { getGuide } from '../content/guia'
import { buildHotelGuideProps } from '../content/guia/hotel/resolve'
import { LIVIN_PARTNER_CODES, isLivinCode } from '../lib/hotels/livin'
import { parseHotelEvent } from '../lib/hotels/events'
import { isValidHotelCode } from '../lib/hotels/codes'

let events: Record<string, unknown>[] = []
beforeEach(() => {
  events = []
  ;(window as any).IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} }
  ;(navigator as any).sendBeacon = undefined
  ;(global as any).fetch = jest.fn((url: string, init?: { body?: string }) => {
    if (url === '/api/hotels/event') events.push(JSON.parse(init!.body!))
    return Promise.reject(new Error('offline'))
  })
})
afterEach(() => { jest.restoreAllMocks() })

const guide = (slug: string) => getGuide(slug)!
const open = (slug: string, search = '', recordVisits = true) => {
  window.history.pushState({}, '', `/guia/${slug}${search}`)
  let u!: ReturnType<typeof render>
  act(() => { u = render(<GuiaClient partner={guide(slug).partner} city={guide(slug).city} recordVisits={recordVisits} />) })
  return u
}

test('the three codes are valid hotel codes, distinct, and the only Livin ones', () => {
  const codes = Object.values(LIVIN_PARTNER_CODES)
  expect(new Set(codes).size).toBe(3)
  codes.forEach((c) => expect(isValidHotelCode(c)).toBe(true))
  expect(isLivinCode(codes[0])).toBe(true); expect(isLivinCode('abcdefghij')).toBe(false)
})

test.each(Object.entries(LIVIN_PARTNER_CODES))('%s: one scan per page load, in the language the page shows', (slug, code) => {
  open(slug)
  expect(events).toEqual([{ code, type: 'scan', lang: 'en' }])
  events = []; open(slug, '?lang=es')
  expect(events).toEqual([{ code, type: 'scan', lang: 'es' }])
})

test('a re-render is not another open', () => {
  const u = open('livin_condesa'); u.rerender(<GuiaClient partner={guide('livin_condesa').partner} city={guide('livin_condesa').city} recordVisits />)
  expect(events.filter((e) => e.type === 'scan')).toHaveLength(1)
})

test('an insider tap is an outbound_click of type "insider"; Airalo and maps have their types; other links send nothing', () => {
  const u = open('livin_condesa')
  const code = LIVIN_PARTNER_CODES.livin_condesa
  events = []
  const link = (href: string) => { const a = document.createElement('a'); a.href = href; a.addEventListener('click', (e) => e.preventDefault()); u.container.appendChild(a); return a }
  fireEvent.click(link("https://wa.me/525539149062?text=Hello"))
  fireEvent.click(link('https://airalo.tpm.li/xkRXTIKe'))
  fireEvent.click(link('https://maps.app.goo.gl/abc'))
  fireEvent.click(link('https://wa.me/5215500000000?text=chef'))
  fireEvent.click(link('https://www.takeachef.com/es-mx/our-chefs'))
  expect(events).toEqual([
    { code, type: 'outbound_click', section: 'insider', lang: 'en' },
    { code, type: 'outbound_click', section: 'airalo', lang: 'en' },
    { code, type: 'outbound_click', section: 'map', lang: 'en' },
  ])
})

test('nothing is sent off production, on /demo, on the hotel guide, or for a guide that is not Livin', () => {
  open('livin_condesa', '', false); expect(events).toEqual([])
  window.history.pushState({}, '', '/demo/x')
  act(() => { render(<GuiaClient partner={guide('livin_condesa').partner} city={guide('livin_condesa').city} recordVisits demo={{ slug: 'x' } as any} />) })
  expect(events.filter((e) => e.type === 'scan')).toEqual([])
  window.history.pushState({}, '', '/guia/cdmx/condesa')
  act(() => { render(<GuiaClient {...buildHotelGuideProps('condesa')!} recordVisits />) })
  expect(events.filter((e) => e.type === 'scan')).toEqual([])
  open('demo'); expect(events.filter((e) => e.type === 'scan')).toEqual([])
})

test('parseHotelEvent: a scan carries only code, language and no section, place or source', () => {
  const code = LIVIN_PARTNER_CODES.livin_roma
  expect(parseHotelEvent({ code, type: 'scan', lang: 'es' })).toEqual({ code, type: 'scan', section: '', lang: 'es' })
  expect(parseHotelEvent({ code, type: 'scan', lang: 'es', section: 'time' })).toBeNull()
  expect(parseHotelEvent({ code, type: 'scan', lang: 'es', place: 'x' })).toBeNull()
  expect(parseHotelEvent({ code, type: 'outbound_click', section: 'insider', lang: 'es' })).toMatchObject({ section: 'insider' })
})
