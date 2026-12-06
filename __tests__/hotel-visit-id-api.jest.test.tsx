/**
 * @jest-environment node
 */
/**
 * The id of one page view, server side: the events API accepts only a well-formed id and stores it in visit_id; /g/{code} stamps the
 * scan with the id of the visit it starts and hands it to the page as ?v= (never for a shared link or a bot); old rows and every
 * report keep working without it.
 */
import { NextRequest } from 'next/server'
import { renderToStaticMarkup } from 'react-dom/server'

const inserts: { table: string; row: Record<string, unknown> }[] = []
let hotelStatus: 'approved' | 'paused' = 'approved'
let missingVisitColumn = false
jest.mock('../lib/hotels/db', () => {
  const approved = () => ({ id: 'hid-1', zone: 'condesa', status: hotelStatus })
  const fake = () => ({
    from: (table: string) => ({
      select: () => ({ eq: () => ({ eq: (_c: string, status: string) => ({ maybeSingle: async () => ({ data: status === hotelStatus ? { id: 'hid-1' } : null, error: null }) }), maybeSingle: async () => ({ data: approved(), error: null }) }) }),
      insert: async (row: Record<string, unknown>) => {
        if (missingVisitColumn && 'visit_id' in row) return { error: { code: 'PGRST204' } }
        inserts.push({ table, row }); return { error: null }
      },
    }),
  })
  return { hotelsDb: fake, getHotelByCode: async () => null }
})

import { POST } from '../app/api/hotels/event/route'
import { GET as scanRoute } from '../app/g/[code]/route'
import { parseHotelEvent } from '../lib/hotels/events'
import { buildReport } from '../lib/hotels/report/build'
import { VISIT_ID_RE, VISIT_TAKE_SCRIPT } from '../lib/hotels/visit'
import GuiaClient from '../app/guia/[partner]/GuiaClient'
import { buildHotelGuideProps } from '../content/guia/hotel/resolve'
import type { ReportEvent } from '../lib/hotels/report/types'

const CODE = 'tjc9ckzteq'
const VID = '0123456789abcdef01234567'
const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
let n = 0
const post = (body: unknown, ua: string | null = CHROME) =>
  POST(new NextRequest('https://www.lagomplan.com/api/hotels/event', { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': `10.2.${Math.floor(n / 250)}.${n++ % 250}`, ...(ua ? { 'user-agent': ua } : {}) } }))
const section = (extra: Record<string, unknown> = {}) => ({ code: CODE, type: 'section_open', section: 'hero', lang: 'en', ...extra })
const mood = (extra: Record<string, unknown> = {}) => ({ code: CODE, type: 'section_open', section: 'mood', source: 'mood_hungry', lang: 'en', ...extra })
const click = (extra: Record<string, unknown> = {}) => ({ code: CODE, type: 'outbound_click', section: 'map', place: 'maleza', source: 'mood_hungry', lang: 'en', ...extra })
const scan = (q = '', ua = CHROME, method = 'GET') => scanRoute(new NextRequest(`https://www.lagomplan.com/g/${CODE}${q}`, { method, headers: { 'user-agent': ua } }), { params: Promise.resolve({ code: CODE }) })

beforeEach(() => { inserts.length = 0; hotelStatus = 'approved'; missingVisitColumn = false })

describe('the API: only a well-formed id', () => {
  test('accepted on every kind of event', () => {
    for (const e of [section({ visit_id: VID }), mood({ visit_id: VID }), click({ visit_id: VID })]) expect(parseHotelEvent(e)).toMatchObject({ visit_id: VID })
  })
  test('absent is fine (older pages send none)', () => { for (const e of [section(), mood(), click()]) expect(parseHotelEvent(e)?.visit_id).toBeUndefined() })
  test('rejected when malformed: the whole event is refused', () => {
    for (const bad of ['', 'abc', VID.toUpperCase(), VID.slice(1), VID + '0', 'g' + VID.slice(1), 123, null, {}, [VID]]) for (const mk of [section, mood, click]) expect(parseHotelEvent(mk({ visit_id: bad }))).toBeNull()
  })
  test('POST: a good id is stored in visit_id; a bad one answers 400 and stores nothing', async () => {
    expect((await post(mood({ visit_id: VID }))).status).toBe(204)
    expect(inserts[0].row).toEqual({ hotel_id: 'hid-1', event_type: 'section_open', section: 'mood', lang: 'en', source: 'mood_hungry', visit_id: VID })
    inserts.length = 0
    expect((await post(mood({ visit_id: 'nope' }))).status).toBe(400)
    expect(inserts).toEqual([])
  })
  test('without an id the row is exactly what it was before (old rows and old pages are unaffected)', async () => {
    await post(section()); await post(click())
    expect(inserts.map((i) => i.row)).toEqual([
      { hotel_id: 'hid-1', event_type: 'section_open', section: 'hero', lang: 'en' },
      { hotel_id: 'hid-1', event_type: 'outbound_click', section: 'map', lang: 'en', place: 'maleza', source: 'mood_hungry' },
    ])
  })
  test('nothing about the guest: the row has only the allowed columns', async () => {
    await post({ ...mood({ visit_id: VID }), ip: '9.9.9.9', ua: 'x', cookie: 'y', device: 'z' })
    expect(Object.keys(inserts[0].row).sort()).toEqual(['event_type', 'hotel_id', 'lang', 'section', 'source', 'visit_id'])
  })
  test('bots stay excluded (their opens are dropped); a paused hotel stores nothing', async () => {
    expect((await post(mood({ visit_id: VID }), 'curl/8.4.0')).status).toBe(204)
    expect((await post(mood({ visit_id: VID }), null)).status).toBe(204)
    hotelStatus = 'paused'; expect((await post(mood({ visit_id: VID }))).status).toBe(204)
    expect(inserts).toEqual([])
  })
  test('before the migration is applied the event is still stored, just without the id', async () => {
    missingVisitColumn = true
    expect((await post(click({ visit_id: VID }))).status).toBe(204)
    expect(inserts.map((i) => i.row)).toEqual([{ hotel_id: 'hid-1', event_type: 'outbound_click', section: 'map', lang: 'en', place: 'maleza', source: 'mood_hungry' }])
  })
})

describe('/g/{code}: the scan and the visit it starts', () => {
  test('a counted scan is stored with a visit id and the redirect hands that same id to the page as ?v=', async () => {
    const res = await scan('?lang=es')
    const loc = new URL(res.headers.get('location')!)
    expect(loc.pathname).toBe('/guia/cdmx/condesa')
    expect(loc.searchParams.get('h')).toBe(CODE); expect(loc.searchParams.get('lang')).toBe('es')
    const v = loc.searchParams.get('v')!
    expect(v).toMatch(VISIT_ID_RE)
    expect(inserts).toEqual([{ table: 'hotel_guide_events', row: { hotel_id: 'hid-1', event_type: 'scan', lang: 'es', visit_id: v } }])
  })
  test('every scan starts a different visit', async () => {
    const a = new URL((await scan()).headers.get('location')!).searchParams.get('v'), b = new URL((await scan()).headers.get('location')!).searchParams.get('v')
    expect(a).not.toBe(b)
  })
  test('a shared link records no scan and its redirect carries no id', async () => {
    const res = await scan('?lang=es&via=share')
    expect(inserts).toEqual([]); expect(res.headers.get('location')).not.toContain('v=')
    expect(new URL(res.headers.get('location')!).search).toBe(`?h=${CODE}&lang=es`)
  })
  test('bots, previews and HEAD record no scan and get no id', async () => {
    for (const r of [await scan('', 'WhatsApp/2.24.1 A'), await scan('', 'facebookexternalhit/1.1'), await scan('', CHROME, 'HEAD')]) expect(r.headers.get('location')).not.toContain('v=')
    expect(inserts).toEqual([])
  })
  test('before the migration the scan is still stored (without the id) and no id is handed over', async () => {
    missingVisitColumn = true
    const res = await scan()
    expect(inserts).toEqual([{ table: 'hotel_guide_events', row: { hotel_id: 'hid-1', event_type: 'scan', lang: 'en' } }])
    expect(res.headers.get('location')).not.toContain('v=')
  })
  test('a ?v= sent TO /g is ignored: /g always makes its own', async () => {
    const res = await scan(`?v=${VID}`)
    expect(new URL(res.headers.get('location')!).searchParams.get('v')).not.toBe(VID)
  })
})

describe('reports and their numbers are unchanged', () => {
  const ev = (iso: string, event_type: string, section: string | null, x: Partial<ReportEvent> = {}): ReportEvent => ({ event_type, section, lang: 'es', created_at: iso, ...x })
  const events: ReportEvent[] = [
    ev('2026-12-03T18:00:00Z', 'scan', null), ev('2026-12-04T18:00:00Z', 'scan', null, { lang: 'en' }),
    ev('2026-12-05T18:00:00Z', 'section_open', 'mood', { source: 'mood_hungry' }), ev('2026-12-05T19:00:00Z', 'outbound_click', 'map', { place: 'maleza', source: 'mood_hungry' }),
    ev('2026-12-06T18:00:00Z', 'outbound_click', 'planner'),
  ]
  const input = (evs: ReportEvent[]) => ({ name: 'Casa Cuenca', code: CODE, countFrom: '2026-12-01', approvedAt: '2026-12-01T18:00:00Z', events: evs })
  const run = (evs: ReportEvent[]) => buildReport([input(evs)], { edition: 'free', lang: 'es', month: '2026-12', now: Date.UTC(2027, 0, 2) })
  test('events with and without a visit id give the very same report', () => {
    const withIds = events.map((e, i) => ({ ...e, visit_id: i < 3 ? VID : null }) as ReportEvent)
    expect(run(withIds)).toEqual(run(events))
  })
})

describe('the hotel page ships the early script in its HTML (and only the hotel pages do)', () => {
  const html = renderToStaticMarkup(<GuiaClient {...buildHotelGuideProps('condesa')!} />)
  test('it is in the server HTML, before the guide content', () => {
    const i = html.indexOf('__lagomVisit'); expect(i).toBeGreaterThan(0)
    expect(html).toContain('<script')
    expect(html.indexOf('<script')).toBeLessThan(html.indexOf('<h1'))
  })
  test('run against a fake browser it cleans the address once, before any other script', () => {
    const calls: string[] = []; const win: { __lagomVisit?: string } = {}
    const run = (href: string) => { calls.length = 0; delete win.__lagomVisit; new Function('location', 'history', 'window', VISIT_TAKE_SCRIPT)({ href }, { state: null, replaceState: (_s: unknown, _t: string, url: string) => calls.push(url) }, win) }
    run(`https://www.lagomplan.com/guia/cdmx/condesa?h=${CODE}&lang=es&v=${VID}`)
    expect(calls).toEqual([`/guia/cdmx/condesa?h=${CODE}&lang=es`]); expect(win.__lagomVisit).toBe(VID)
    run(`https://www.lagomplan.com/guia/cdmx/condesa?h=${CODE}&lang=es`)
    expect(calls).toEqual([]); expect(win.__lagomVisit).toBeUndefined()
    run(`https://www.lagomplan.com/guia/cdmx/condesa?v=BAD&h=${CODE}`)
    expect(calls).toEqual([`/guia/cdmx/condesa?h=${CODE}`]); expect(win.__lagomVisit).toBeUndefined()
  })
})
