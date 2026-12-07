/**
 * @jest-environment node
 */
/**
 * POST /api/hotels/signup stores the partner type on every sign-up, the operator fields and the outreach code;
 * a hotel keeps working before the migration is applied, an operator is refused rather than stored half-way.
 */
import { NextRequest } from 'next/server'

const inserts: Record<string, unknown>[] = []
let missingColumns = false
jest.mock('../lib/hotels/db', () => ({
  hotelsDb: () => ({
    from: () => ({
      insert: (row: Record<string, unknown>) => ({
        select: () => ({
          single: async () => {
            if (missingColumns && ('partner_type' in row)) return { data: null, error: { code: 'PGRST204' } }
            inserts.push(row)
            return { data: { id: 'x', code: row.code, hotel_name: row.hotel_name, zone: row.zone, status: row.status, contact_name: 'a', contact_email: 'a@b.co', ...row }, error: null }
          },
        }),
      }),
      select: () => ({ ilike: () => ({ ilike: () => ({ limit: async () => ({ data: [] }) }) }) }),
    }),
  }),
}))
jest.mock('../lib/hotels/emails', () => ({ sendSignupNotification: async () => ({ ok: true }), sendWaitlistConfirmation: async () => ({ ok: true }) }))

import { POST } from '../app/api/hotels/signup/route'

let n = 0
const base = { hotelName: 'Casa Roma', contactName: 'Ana', email: 'ana@casa.com', contactPhone: '55 1234 5678', terms: true, website: '', lang: 'es' }
const post = (body: Record<string, unknown>) =>
  POST(new NextRequest('https://www.lagomplan.com/api/hotels/signup', { method: 'POST', body: JSON.stringify({ openedAt: Date.now() - 10_000, ...base, ...body }), headers: { 'x-forwarded-for': `10.9.0.${n++ % 250}` } }))

beforeEach(() => { inserts.length = 0; missingColumns = false })

test('a hotel is stored with partner_type hotel, rooms, and no operator fields', async () => {
  expect((await post({ partnerType: 'hotel', zone: 'roma', rooms: '12' })).status).toBe(200)
  expect(inserts[0]).toMatchObject({ partner_type: 'hotel', rooms: 12, zone: 'roma', status: 'pending' })
  expect(inserts[0]).not.toHaveProperty('units'); expect(inserts[0]).not.toHaveProperty('neighborhoods'); expect(inserts[0]).not.toHaveProperty('ref_code')
})

test('an operator is stored with units, every zone picked and the primary zone', async () => {
  expect((await post({ partnerType: 'operator', units: '8', neighborhoods: ['roma', 'polanco'] })).status).toBe(200)
  expect(inserts[0]).toMatchObject({ partner_type: 'operator', units: 8, rooms: null, zone: 'roma', neighborhoods: ['roma', 'polanco'], status: 'pending' })
})

test('an operator only in another zone goes to the waitlist', async () => {
  await post({ partnerType: 'operator', units: '2', neighborhoods: ['other'], requestedZone: 'Coyoacán' })
  expect(inserts[0]).toMatchObject({ zone: null, requested_zone: 'Coyoacán', status: 'waitlist' })
})

test('the outreach code is saved when valid and ignored (not an error) when not', async () => {
  await post({ partnerType: 'hotel', zone: 'roma', rooms: '12', ref: 'red-tree-house' })
  expect(inserts[0]).toMatchObject({ ref_code: 'red-tree-house' })
  inserts.length = 0
  expect((await post({ partnerType: 'hotel', zone: 'roma', rooms: '12', ref: 'Bad Code!', email: 'b@casa.com' })).status).toBe(200)
  expect(inserts[0]).not.toHaveProperty('ref_code')
})

test('a missing or unknown partner type is refused', async () => {
  expect((await post({ zone: 'roma', rooms: '12' })).status).toBe(422)
  expect((await post({ partnerType: 'hostel', zone: 'roma', rooms: '12' })).status).toBe(422)
  expect(inserts).toHaveLength(0)
})

test('before the migration: a hotel is still stored (without the new columns), an operator is refused', async () => {
  missingColumns = true
  expect((await post({ partnerType: 'hotel', zone: 'roma', rooms: '12' })).status).toBe(200)
  expect(inserts).toHaveLength(1); expect(inserts[0]).not.toHaveProperty('partner_type')
  expect((await post({ partnerType: 'operator', units: '8', neighborhoods: ['roma'], email: 'c@casa.com' })).status).toBe(500)
  expect(inserts).toHaveLength(1)
})
