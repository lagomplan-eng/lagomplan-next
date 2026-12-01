/**
 * @jest-environment node
 */
/**
 * Outreach opens, server side: POST /api/guia/open stores one row for a valid code and drops bots, link previews, scanners and
 * prefetches; the admin list; hotel report numbers do not move.
 */
import { NextRequest } from 'next/server'

const inserts: { table: string; row: Record<string, unknown> }[] = []
let tableMissing = false
jest.mock('../lib/hotels/db', () => ({
  hotelsDb: () => ({ from: (table: string) => ({ insert: async (row: Record<string, unknown>) => { if (tableMissing) return { error: { code: '42P01' } }; inserts.push({ table, row }); return { error: null } } }) }),
  getHotelByCode: async () => null,
}))

import { POST } from '../app/api/guia/open/route'
import { REF_RE, isLinkScannerUserAgent, isTestRef, isValidRef } from '../lib/outreach/ref'
import { mxStamp, opensCsv, summarizeOpens } from '../lib/outreach/list'
import { buildReport } from '../lib/hotels/report/build'

const CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
let n = 0
const post = (body: unknown, ua: string | null = CHROME, headers: Record<string, string> = {}) =>
  POST(new NextRequest('https://www.lagomplan.com/api/guia/open', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'x-forwarded-for': `10.3.${Math.floor(n / 250)}.${n++ % 250}`, ...(ua ? { 'user-agent': ua } : {}), ...headers } }))
const ok = (extra: Record<string, unknown> = {}) => ({ ref: 'red-tree-house', zone: 'condesa', lang: 'es', ...extra })

beforeEach(() => { inserts.length = 0; tableMissing = false })

describe('the code', () => {
  test('2 to 32 characters: lowercase letters, digits, hyphens', () => {
    for (const good of ['ab', 'red-tree-house', 'casa-izeba', 'test-1', 'a'.repeat(32), '12', 'a-b']) expect(isValidRef(good)).toBe(true)
    for (const bad of ['', 'a', 'a'.repeat(33), 'Red-Tree', 'red tree', 'red_tree', 'red.tree', 'ré', '<b>', 'a/b', null, 5, undefined, ['ab']]) expect(isValidRef(bad)).toBe(false)
    expect(REF_RE.source).toBe('^[a-z0-9-]{2,32}$')
    expect(isTestRef('test-ana')).toBe(true); expect(isTestRef('testing')).toBe(false); expect(isTestRef('casa-test-1')).toBe(false)
  })
})

describe('one open stored per page load of a valid link', () => {
  test('stores the code, the zone, the language and a device:browser bucket, nothing else', async () => {
    expect((await post(ok())).status).toBe(204)
    expect(inserts).toEqual([{ table: 'outreach_opens', row: { code: 'red-tree-house', zone: 'condesa', lang: 'es', ua_summary: 'mobile:safari' } }])
  })
  test('nothing about the visitor beyond that (no IP, no cookie, no id, no raw user agent)', async () => {
    await post({ ...ok(), ip: '9.9.9.9', ua: CHROME, cookie: 'x', visit_id: 'y' }, CHROME, { cookie: 'a=b' })
    expect(Object.keys(inserts[0].row).sort()).toEqual(['code', 'lang', 'ua_summary', 'zone'])
    expect(JSON.stringify(inserts[0].row)).not.toMatch(/10\.3|Mozilla|a=b/)
  })
  test('each zone; the same hotel opening twice is two page loads', async () => {
    for (const zone of ['condesa', 'roma', 'polanco']) await post(ok({ zone }))
    await post(ok()); await post(ok())
    expect(inserts.map((i) => i.row.zone)).toEqual(['condesa', 'roma', 'polanco', 'condesa', 'condesa'])
  })
  test('any valid code counts, registered or not; test- codes are stored too', async () => {
    await post(ok({ ref: 'never-registered-9' })); await post(ok({ ref: 'test-ana' }))
    expect(inserts.map((i) => i.row.code)).toEqual(['never-registered-9', 'test-ana'])
  })
})

describe('bots, link previews, scanners, prefetches: not counted', () => {
  const previews = ['WhatsApp/2.24.10.80 A', 'WhatsApp/2.24.5 i', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 facebookexternalhit/1.1 Facebot Twitterbot/1.0', // iMessage link previews
    'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)', 'TelegramBot (like TwitterBot)', 'Discordbot/2.0', 'Googlebot/2.1', 'curl/8.4.0', 'python-requests/2.31', 'HeadlessChrome/131.0', 'Mozilla/5.0 Lighthouse', 'node-fetch/1.0']
  test.each(previews)('%s', async (ua) => { expect((await post(ok(), ua)).status).toBe(204); expect(inserts).toEqual([]) })
  test('no user agent at all', async () => { await post(ok(), null); expect(inserts).toEqual([]) })
  test('email and security scanners', async () => {
    for (const ua of ['Mozilla/5.0 (compatible; Mimecast)', 'Mozilla/5.0 Proofpoint URL Defense', 'Microsoft Office/16.0 (Windows NT 10.0)', 'Mozilla/5.0 BarracudaCentral', 'Mozilla/5.0 (X11) SafeLinks']) { await post(ok(), ua); expect(isLinkScannerUserAgent(ua)).toBe(true) }
    expect(inserts).toEqual([])
    expect(isLinkScannerUserAgent(CHROME)).toBe(false)
  })
  test('prefetches and prerenders', async () => {
    await post(ok(), CHROME, { purpose: 'prefetch' }); await post(ok(), CHROME, { 'sec-purpose': 'prefetch;prerender' }); await post(ok(), CHROME, { 'x-moz': 'prefetch' })
    expect(inserts).toEqual([])
  })
  test('HEAD (and any method but POST) never gets here', () => { const mod = require('../app/api/guia/open/route'); expect(Object.keys(mod).filter((k) => /^(GET|HEAD|PUT|DELETE|PATCH)$/.test(k))).toEqual([]) })
})

describe('a malformed or missing code stores nothing and never breaks anything', () => {
  test.each([[{ ...ok(), ref: 'Red-Tree' }], [{ ...ok(), ref: 'a' }], [{ ...ok(), ref: 'a'.repeat(33) }], [{ ...ok(), ref: 'a b' }], [{ ...ok(), ref: undefined }], [{ ...ok(), ref: { x: 1 } }],
    [{ ...ok(), zone: 'centro' }], [{ ...ok(), zone: undefined }], [{ ...ok(), lang: 'fr' }], ['not json'], ['null'], ['[]'], ['']])('%j', async (b) => {
    expect((await post(b)).status).toBe(204); expect(inserts).toEqual([])
  })
  test('without the table the open is simply not stored (still 204)', async () => { tableMissing = true; expect((await post(ok())).status).toBe(204); expect(inserts).toEqual([]) })
})

describe('the admin list', () => {
  const rows = [
    { code: 'red-tree-house', zone: 'condesa', created_at: '2026-12-01T16:05:00Z' },
    { code: 'red-tree-house', zone: 'condesa', created_at: '2026-12-01T15:00:00Z' },
    { code: 'casa-izeba', zone: 'roma', created_at: '2026-12-02T01:30:00Z' },
    { code: 'test-ana', zone: 'polanco', created_at: '2026-12-02T20:00:00Z' },
  ]
  test('one line per code: zone, opens, first and last in Mexico City time, newest last open first, test- apart', () => {
    const { main, test } = summarizeOpens(rows)
    expect(main.map((l) => [l.code, l.zoneLabel, l.opens, mxStamp(l.first), mxStamp(l.last)])).toEqual([
      ['casa-izeba', 'Roma Norte', 1, '2026-12-01 19:30', '2026-12-01 19:30'],
      ['red-tree-house', 'Condesa', 2, '2026-12-01 09:00', '2026-12-01 10:05'],
    ])
    expect(test.map((l) => l.code)).toEqual(['test-ana']); expect(main.some((l) => l.code.startsWith('test-'))).toBe(false)
  })
  test('CSV: header, one line per code, quoted', () => {
    const csv = opensCsv(summarizeOpens(rows).main)
    expect(csv.split('\r\n')[0]).toBe('code,zone,opens,first_open_mx,last_open_mx,group')
    expect(csv).toContain('"red-tree-house","Condesa","2","2026-12-01 09:00","2026-12-01 10:05","real"')
    expect(opensCsv(summarizeOpens(rows).test, 'test')).toContain('"test-ana","Polanco","1"')
  })
  test('no opens: empty lists', () => expect(summarizeOpens([])).toEqual({ main: [], test: [] }))
})

describe('hotel report numbers do not move', () => {
  test('a report built from the same hotel events is identical (outreach opens live in their own table)', () => {
    const e = [{ event_type: 'scan', section: null, lang: 'es', created_at: '2026-12-03T18:00:00Z' }, { event_type: 'section_open', section: 'mood', source: 'mood_hungry', lang: 'es', created_at: '2026-12-05T18:00:00Z' }]
    const run = () => buildReport([{ name: 'Casa Cuenca', code: 'tjc9ckzteq', countFrom: '2026-12-01', approvedAt: '2026-12-01T18:00:00Z', events: e }], { edition: 'free', lang: 'es', month: '2026-12', now: Date.UTC(2027, 0, 2) })
    expect(run().properties[0].visits.total).toBe(1); expect(run()).toEqual(run())
  })
})
