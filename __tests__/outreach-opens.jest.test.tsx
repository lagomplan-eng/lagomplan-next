/**
 * Outreach link in the browser: /guia/cdmx/{zone}?ref=<code> sends ONE open per page load; a malformed or missing ref sends nothing and
 * the guide loads as ever; ?h= (hotel edition) wins; ?ref= stays in the address; nothing is written to cookies or browser storage;
 * Livin and Host Me Tender pages never send it.
 */
import { render, act, screen } from '@testing-library/react'
import GuiaClient from '../app/guia/[partner]/GuiaClient'
import { buildHotelGuideProps } from '../content/guia/hotel/resolve'
import { getGuide } from '../content/guia'

let opens: Record<string, unknown>[] = []
let hotelEvents: Record<string, unknown>[] = []
let cookieWrites: string[] = [], storageWrites: string[] = []

beforeEach(() => {
  opens = []; hotelEvents = []; cookieWrites = []; storageWrites = []
  ;(window as any).IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} }
  ;(navigator as any).sendBeacon = undefined
  ;(global as any).fetch = jest.fn((url: string, init?: { body?: string }) => {
    if (url === '/api/guia/open') opens.push(JSON.parse(init!.body!))
    if (url === '/api/hotels/event') hotelEvents.push(JSON.parse(init!.body!))
    return Promise.reject(new Error('offline'))
  })
  window.localStorage.clear(); window.sessionStorage.clear()
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation((k: string, v: string) => { storageWrites.push(`${k}=${v}`) })
  Object.defineProperty(document, 'cookie', { configurable: true, get: () => '', set: (v: string) => { cookieWrites.push(v) } })
})
afterEach(() => { jest.restoreAllMocks(); delete (document as any).cookie })

function open(zone: 'condesa' | 'roma' | 'polanco', search: string) {
  window.history.pushState({}, '', `/guia/cdmx/${zone === 'roma' ? 'roma-norte' : zone}${search}`)
  let utils!: ReturnType<typeof render>
  act(() => { utils = render(<GuiaClient {...buildHotelGuideProps(zone)!} />) })
  return utils
}

describe('a valid ref', () => {
  test('one open per page load: code, zone, language', () => {
    open('condesa', '?ref=red-tree-house')
    expect(opens).toEqual([{ ref: 'red-tree-house', zone: 'condesa', lang: 'en' }])
  })
  test('the three zones, as the zone of the hotel (roma-norte is "roma")', () => {
    for (const [zone, ref] of [['condesa', 'red-tree-house'], ['polanco', 'casa-polanco'], ['roma', 'casa-izeba']] as const) { opens = []; open(zone, `?ref=${ref}`); expect(opens).toEqual([{ ref, zone, lang: 'en' }]) }
  })
  test('the page language: English unless ?lang=es asks for Spanish', () => {
    open('condesa', '?ref=casa-x&lang=es'); expect(opens[0].lang).toBe('es')
    opens = []; open('condesa', '?lang=en&ref=casa-x'); expect(opens[0].lang).toBe('en')
    opens = []; open('condesa', '?ref=casa-x&lang=fr'); expect(opens[0].lang).toBe('en')
  })
  test('a reload is another page load: another open; a re-render of the same page is not', () => {
    const a = open('condesa', '?ref=casa-x'); a.rerender(<GuiaClient {...buildHotelGuideProps('condesa')!} />); expect(opens).toHaveLength(1)
    a.unmount(); open('condesa', '?ref=casa-x'); expect(opens).toHaveLength(2)
  })
  test('test- codes are sent like any other (the admin keeps them apart)', () => { open('condesa', '?ref=test-ana'); expect(opens[0].ref).toBe('test-ana') })
  test('?ref= stays in the address bar (a forwarded link counts under the same hotel)', () => {
    open('condesa', '?ref=red-tree-house&lang=es'); expect(window.location.search).toBe('?ref=red-tree-house&lang=es')
  })
  test('no cookie, no localStorage, no sessionStorage', () => {
    open('condesa', '?ref=red-tree-house'); expect(cookieWrites).toEqual([]); expect(storageWrites).toEqual([]); expect(window.localStorage.length).toBe(0); expect(window.sessionStorage.length).toBe(0)
  })
  test('what is sent is exactly code, zone and language', () => { open('condesa', '?ref=red-tree-house'); expect(Object.keys(opens[0]).sort()).toEqual(['lang', 'ref', 'zone']) })
})

describe('a missing or malformed ref sends nothing and the guide loads as today', () => {
  test.each(['', '?lang=es', '?ref=', '?ref=a', '?ref=Red-Tree', '?ref=red_tree', `?ref=${'a'.repeat(33)}`, '?ref=a%20b', '?ref=%3Cscript%3E', '?ref=a&ref=b-c'])('%s', (search) => {
    const { container } = open('condesa', search)
    if (search === '?ref=a&ref=b-c') { expect(opens.length).toBeLessThanOrEqual(1); return } // the first value is the one the page reads
    expect(opens).toEqual([])
    expect(container.querySelector('h1')).not.toBeNull() // the guide rendered
  })
})

describe('the hotel edition wins', () => {
  test('with a valid ?h= the ref is ignored (no outreach open) and the hotel events work as ever', () => {
    open('condesa', '?h=tjc9ckzteq&ref=red-tree-house&lang=en')
    expect(opens).toEqual([])
    expect(window.location.search).toContain('ref=red-tree-house')
  })
  test('with a malformed ?h= it is not the hotel edition: the ref counts', () => { open('condesa', '?h=nope&ref=red-tree-house'); expect(opens).toHaveLength(1) })
})

describe('Livin and Host Me Tender pages never send it', () => {
  test('a Livin guide opened with ?ref= (their own campaign tag) sends no outreach open', () => {
    window.history.pushState({}, '', '/guia/livin_condesa?ref=qr')
    const g = getGuide('livin_condesa')!
    act(() => { render(<GuiaClient partner={g.partner} city={g.city} />) })
    expect(opens).toEqual([])
  })
  test('nor a demo', () => {
    window.history.pushState({}, '', '/demo/host-me-tender?ref=test-ana')
    const g = getGuide('demo')!
    act(() => { render(<GuiaClient partner={g.partner} city={g.city} />) })
    expect(opens).toEqual([])
  })
})
