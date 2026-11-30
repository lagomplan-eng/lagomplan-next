/**
 * The id of one page view of the hotel guide (browser): every event of the visit carries the same random id, a reload makes a new one,
 * nothing is written to cookies or browser storage, the id the QR redirect leaves in the address is taken and removed at once, and a
 * shared link never carries it.
 */
import { render, fireEvent, act, screen } from '@testing-library/react'
import GuiaClient from '../app/guia/[partner]/GuiaClient'
import { buildHotelGuideProps } from '../content/guia/hotel/resolve'
import { VISIT_ID_RE, VISIT_TAKE_SCRIPT, isValidVisitId, newVisitId, takeVisitFromUrl } from '../lib/hotels/visit'

const CODE = 'tjc9ckzteq'
const ADOPTED = 'a1b2c3d4e5f6a1b2c3d4e5f6'
let sent: Record<string, any>[] = []
let cookieWrites: string[] = []
let storageWrites: string[] = []

beforeEach(() => {
  sent = []; cookieWrites = []; storageWrites = []
  ;(window as any).IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} }
  ;(navigator as any).sendBeacon = undefined
  ;(global as any).fetch = jest.fn((url: string, init?: { body?: string }) => { if (url === '/api/hotels/event') sent.push(JSON.parse(init!.body!)); return Promise.reject(new Error('offline')) })
  window.localStorage.clear(); window.sessionStorage.clear()
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation((k: string, v: string) => { storageWrites.push(`${k}=${v}`) })
  const desc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!
  Object.defineProperty(document, 'cookie', { configurable: true, get: () => '', set: (v: string) => { cookieWrites.push(v) } })
  void desc
})
afterEach(() => { jest.restoreAllMocks(); delete (document as any).cookie })

function open(search = `?h=${CODE}&lang=en`, zone: 'condesa' | 'roma' = 'condesa') {
  window.history.pushState({}, '', `/guia/cdmx/${zone === 'roma' ? 'roma-norte' : zone}${search}`)
  let utils!: ReturnType<typeof render>
  act(() => { utils = render(<GuiaClient {...buildHotelGuideProps(zone)!} />) })
  return utils
}
const click = (el: Element) => act(() => { fireEvent.click(el) })
const tab = (c: HTMLElement, label: string) => [...c.querySelectorAll('[role="tab"]')].find((t) => t.textContent === label)!
/** A visit: a mood, a zone tab, a plan, a tap on a place's Map link and on the planner link. */
function doVisit(container: HTMLElement) {
  click(screen.getByRole('button', { name: /hungry/i }))
  click(tab(container, 'Roma Norte'))
  click(screen.getByRole('tab', { name: '48 hours' }))
  const map = [...container.querySelectorAll('a[data-place]')][0] as HTMLAnchorElement
  map.addEventListener('click', (e) => e.preventDefault()); click(map)
  const planner = [...container.querySelectorAll('a[href]')].find((a) => /\/planner|\/planificador/.test((a as HTMLAnchorElement).getAttribute('href')!)) as HTMLAnchorElement | undefined
  if (planner) { planner.addEventListener('click', (e) => e.preventDefault()); click(planner) }
}

describe('the id: random, in memory, no device', () => {
  test('24 hex characters, valid for the API, different every time', () => {
    const ids = new Set(Array.from({ length: 500 }, () => newVisitId()))
    expect(ids.size).toBe(500)
    for (const id of ids) { expect(id).toMatch(VISIT_ID_RE); expect(isValidVisitId(id)).toBe(true) }
  })
  test('made only from the secure random source: the user agent, language and screen change nothing', () => {
    const real = globalThis.crypto
    const fixed = { getRandomValues: (a: Uint8Array) => { a.set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); return a } }
    Object.defineProperty(globalThis, 'crypto', { value: fixed, configurable: true })
    try {
      const a = newVisitId()
      jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Something Else/1.0'); jest.spyOn(navigator, 'language', 'get').mockReturnValue('fr')
      expect(newVisitId()).toBe(a)
      expect(a).toBe('0102030405060708090a0b0c')
    } finally { Object.defineProperty(globalThis, 'crypto', { value: real, configurable: true }) }
  })
  test('with no secure random source there is no id (events are sent without one, never with a weak one)', () => {
    const real = globalThis.crypto
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
    try { expect(newVisitId()).toBeNull() } finally { Object.defineProperty(globalThis, 'crypto', { value: real, configurable: true }) }
  })
  test('what is valid and what is not', () => {
    for (const bad of ['', 'xyz', 'A1B2C3D4E5F6A1B2C3D4E5F6', 'a1b2c3d4e5f6a1b2c3d4e5f', 'a1b2c3d4e5f6a1b2c3d4e5f67', 'a1b2c3d4e5f6a1b2c3d4e5g6', null, 5, {}]) expect(isValidVisitId(bad)).toBe(false)
  })
})

describe('one page view: every event carries the same id', () => {
  test('mood, zone, plan opens and place / planner clicks share one id', () => {
    const { container } = open()
    doVisit(container)
    const kinds = new Set(sent.map((e) => `${e.type}:${e.section}`))
    expect([...kinds]).toEqual(expect.arrayContaining(['section_open:mood', 'section_open:zone', 'section_open:plan', 'outbound_click:map']))
    expect(sent.length).toBeGreaterThanOrEqual(4)
    const ids = new Set(sent.map((e) => e.visit_id))
    expect(ids.size).toBe(1)
    expect([...ids][0]).toMatch(VISIT_ID_RE)
  })
  test('a reload is a new page view with a new id', () => {
    const a = open(); doVisit(a.container); const first = sent[0].visit_id
    a.unmount(); sent = []
    const b = open(); doVisit(b.container)
    expect(sent.length).toBeGreaterThanOrEqual(4)
    expect(new Set(sent.map((e) => e.visit_id)).size).toBe(1)
    expect(sent[0].visit_id).not.toBe(first)
  })
  test('the page-section events (the hero and so on) carry it too', () => {
    const seen: Function[] = []
    ;(window as any).IntersectionObserver = class { cb: Function; constructor(cb: Function) { this.cb = cb; seen.push(cb) } observe(el: Element) { this.cb([{ isIntersecting: true, target: el }]) } disconnect() {} unobserve() {} }
    open()
    const sections = sent.filter((e) => e.type === 'section_open' && e.section === 'hero')
    expect(sections.length).toBe(1)
    expect(sections[0].visit_id).toMatch(VISIT_ID_RE)
  })
  test('a shared-link visit (?via=share) is a real visit with its own id', () => {
    const { container } = open(`?h=${CODE}&lang=en&via=share`); doVisit(container)
    expect(sent.length).toBeGreaterThanOrEqual(4); expect(new Set(sent.map((e) => e.visit_id)).size).toBe(1)
  })
  test('no ?h= (no hotel code): nothing is sent at all', () => { const { container } = open('?lang=en'); doVisit(container); expect(sent).toEqual([]) })
})

describe('nothing is stored in the browser', () => {
  test('no cookie, no localStorage, no sessionStorage write during a whole visit', () => {
    const { container } = open(`?h=${CODE}&lang=en&v=${ADOPTED}`); doVisit(container)
    expect(cookieWrites).toEqual([]); expect(storageWrites).toEqual([])
    expect(window.localStorage.length).toBe(0); expect(window.sessionStorage.length).toBe(0)
  })
  test('the id appears nowhere but in the event bodies', () => {
    const { container } = open(); doVisit(container)
    const id = sent[0].visit_id
    expect(document.cookie).not.toContain(id); expect(JSON.stringify({ ...window.localStorage })).not.toContain(id)
    expect(window.location.href).not.toContain(id)
  })
})

describe('the scan\'s id: taken from the address and removed at once', () => {
  test('?v= is adopted: the events carry it, and the address bar no longer shows it', () => {
    const replace = jest.spyOn(window.history, 'replaceState')
    const { container } = open(`?h=${CODE}&lang=en&v=${ADOPTED}`)
    expect(replace).toHaveBeenCalled()
    expect(window.location.search).toBe(`?h=${CODE}&lang=en`)
    expect(window.location.href).not.toContain(ADOPTED)
    doVisit(container)
    expect(sent.length).toBeGreaterThanOrEqual(4)
    expect(sent.every((e) => e.visit_id === ADOPTED)).toBe(true)
  })
  test('a malformed ?v= is removed too and never used', () => {
    const { container } = open(`?h=${CODE}&lang=en&v=not-an-id`)
    expect(window.location.search).toBe(`?h=${CODE}&lang=en`)
    doVisit(container)
    expect(sent.every((e) => e.visit_id !== 'not-an-id' && VISIT_ID_RE.test(e.visit_id))).toBe(true)
  })
  test('without ?h= the id is still removed from the address', () => { open(`?lang=en&v=${ADOPTED}`); expect(window.location.search).toBe('?lang=en') })
  test('the other parameters and the hash stay', () => {
    window.history.pushState({}, '', `/guia/cdmx/condesa?h=${CODE}&v=${ADOPTED}&lang=es#hotel`)
    expect(takeVisitFromUrl()).toBe(ADOPTED)
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(`/guia/cdmx/condesa?h=${CODE}&lang=es#hotel`)
    expect(takeVisitFromUrl()).toBeNull()
  })
  test('a reload of the cleaned address finds no id: it is a new visit', () => {
    const a = open(`?h=${CODE}&lang=en&v=${ADOPTED}`); a.unmount()
    const b = open(window.location.search) // what a reload loads
    doVisit(b.container)
    expect(sent.every((e) => e.visit_id !== ADOPTED)).toBe(true)
  })
})

describe('a shared link never carries a visit id', () => {
  test('"Send this guide to my phone" links to /g/{code}?via=share only', () => {
    const { container } = open(`?h=${CODE}&lang=en&v=${ADOPTED}`)
    const a = [...container.querySelectorAll('a[href]')].find((x) => /wa\.me/.test((x as HTMLAnchorElement).href) && /via/.test(decodeURIComponent((x as HTMLAnchorElement).href))) as HTMLAnchorElement
    expect(a).toBeTruthy()
    const href = decodeURIComponent(a.href)
    expect(href).toContain(`/g/${CODE}`); expect(href).toContain('via=share')
    expect(href).not.toMatch(/[?&]v=/); expect(href).not.toContain(ADOPTED)
  })
})

describe('the id is taken out of the address before anything else runs', () => {
  const runScript = () => new Function(VISIT_TAKE_SCRIPT)() // the very text the hotel page ships inline
  test('the hotel page ships it; the page code gates it on the hotel edition (Livin and Host Me Tender get none)', () => {
    const src = require('fs').readFileSync(require('path').join(process.cwd(), 'app/guia/[partner]/GuiaClient.tsx'), 'utf8')
    expect(src).toMatch(/\{hotel && <script suppressHydrationWarning dangerouslySetInnerHTML=\{\{ __html: VISIT_TAKE_SCRIPT \}\} \/>\}/)
  })
  test('the script removes ?v= from the address and keeps only the other parameters; the id lives in memory', () => {
    window.history.pushState({}, '', `/guia/cdmx/condesa?h=${CODE}&v=${ADOPTED}&lang=es#x`)
    runScript()
    expect(window.location.search).toBe(`?h=${CODE}&lang=es`); expect(window.location.hash).toBe('#x')
    expect(window.__lagomVisit).toBe(ADOPTED)
  })
  test('the page then uses that id for its events, and the variable is cleared', () => {
    window.history.pushState({}, '', `/guia/cdmx/condesa?h=${CODE}&v=${ADOPTED}&lang=en`)
    runScript()
    const { container } = render(<GuiaClient {...buildHotelGuideProps('condesa')!} />)
    act(() => {}); doVisit(container)
    expect(sent.length).toBeGreaterThanOrEqual(4); expect(sent.every((e) => e.visit_id === ADOPTED)).toBe(true)
    expect(window.__lagomVisit).toBeUndefined()
    expect(window.location.search).toBe(`?h=${CODE}&lang=en`)
  })
  test('a malformed id is removed and never kept', () => {
    window.history.pushState({}, '', `/guia/cdmx/condesa?h=${CODE}&v=zzz`)
    runScript()
    expect(window.location.search).toBe(`?h=${CODE}`); expect(window.__lagomVisit).toBeUndefined()
  })
  test('with no ?v= the script does nothing (no history entry is touched)', () => {
    window.history.pushState({}, '', `/guia/cdmx/condesa?h=${CODE}`)
    const replace = jest.spyOn(window.history, 'replaceState'); runScript()
    expect(replace).not.toHaveBeenCalled(); expect(window.__lagomVisit).toBeUndefined()
  })
})
