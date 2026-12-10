/**
 * @jest-environment node
 */
/** POST /api/hotels/event for Livin: a scan and an insider tap are stored for the Livin codes only; bots and prefetches drop. */
import { NextRequest } from 'next/server'

const inserts: Record<string, unknown>[] = []
jest.mock('../lib/hotels/db', () => ({
  hotelsDb: () => ({ from: (t: string) => t === 'hotel_partners'
    ? { select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: 'h1' } }) }) }) }) }
    : { insert: async (row: Record<string, unknown>) => { inserts.push(row); return { error: null } } } }),
}))
import { POST } from '../app/api/hotels/event/route'
import { LIVIN_PARTNER_CODES } from '../lib/hotels/livin'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
let n = 0
const post = (body: unknown, ua = IPHONE, h: Record<string, string> = {}) => POST(new NextRequest('https://www.lagomplan.com/api/hotels/event', { method: 'POST', body: JSON.stringify(body), headers: { 'user-agent': ua, 'x-forwarded-for': `10.7.0.${n++ % 250}`, ...h } }))
const LIVIN = LIVIN_PARTNER_CODES.livin_condesa, HOTEL = 'mnqn9bc7sy'
beforeEach(() => { inserts.length = 0 })

test('a Livin scan is stored as a scan, with no section', async () => {
  expect((await post({ code: LIVIN, type: 'scan', lang: 'es' })).status).toBe(204)
  expect(inserts).toEqual([{ hotel_id: 'h1', event_type: 'scan', lang: 'es' }])
})
test('a Livin insider tap is stored as an outbound_click "insider"', async () => {
  await post({ code: LIVIN, type: 'outbound_click', section: 'insider', lang: 'en' })
  expect(inserts).toEqual([{ hotel_id: 'h1', event_type: 'outbound_click', section: 'insider', lang: 'en' }])
})
test('a scan or an insider tap for a hotel code stores nothing (its scans stay the QR\'s)', async () => {
  await post({ code: HOTEL, type: 'scan', lang: 'es' })
  await post({ code: HOTEL, type: 'outbound_click', section: 'insider', lang: 'es' })
  expect(inserts).toEqual([])
})
test('bots, previews and prefetches are not an open', async () => {
  await post({ code: LIVIN, type: 'scan', lang: 'es' }, 'WhatsApp/2.23.20 A')
  await post({ code: LIVIN, type: 'scan', lang: 'es' }, 'Googlebot/2.1')
  await post({ code: LIVIN, type: 'scan', lang: 'es' }, IPHONE, { purpose: 'prefetch' })
  expect(inserts).toEqual([])
})
test('hotel taps are unchanged: experience_book for a hotel code is stored as before', async () => {
  await post({ code: HOTEL, type: 'outbound_click', section: 'experience_book', lang: 'es' })
  expect(inserts).toEqual([{ hotel_id: 'h1', event_type: 'outbound_click', section: 'experience_book', lang: 'es' }])
})
