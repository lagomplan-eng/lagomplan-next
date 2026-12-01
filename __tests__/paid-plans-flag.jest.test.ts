/**
 * Paid plans are off by default (PAID_PLANS_ENABLED, lib/feature-flags.ts): no signed-in user is ever blocked for credits,
 * no credit is consumed, and the plan state reports "no limit" so the client shows no quota or paywall.
 * With the flag on the original entitlement behaviour is intact (so Explorer can come back).
 */
const admin = { from: jest.fn() }
const server = { auth: { getUser: jest.fn() } }
jest.mock('../lib/supabase/server', () => ({
  getSupabaseAdmin: () => admin,
  getSupabaseServer: async () => server,
}))

import { checkGenerationAllowed, consumeOneTrip, getPlanState } from '../lib/entitlements'
import { isPaidPlansEnabled } from '../lib/feature-flags'

/** A user_entitlements row with 0 credits left, on the free tier. */
function entitlementRow(row: Record<string, unknown>) {
  const chain: any = {
    select: () => chain, eq: () => chain, update: jest.fn(() => chain), upsert: () => chain,
    single: async () => ({ data: row }),
  }
  admin.from.mockReturnValue(chain)
  return chain
}

beforeEach(() => {
  jest.clearAllMocks()
  delete process.env.PAID_PLANS_ENABLED
  server.auth.getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null })
})

describe('flag', () => {
  test('default off; only the exact string "true" turns it on', () => {
    expect(isPaidPlansEnabled()).toBe(false)
    process.env.PAID_PLANS_ENABLED = '1'; expect(isPaidPlansEnabled()).toBe(false)
    process.env.PAID_PLANS_ENABLED = 'true'; expect(isPaidPlansEnabled()).toBe(true)
  })
})

describe('paid plans OFF (default)', () => {
  test('a signed-in user with 0 credits is allowed, and the entitlement row is not even read', async () => {
    entitlementRow({ tier: 'free', trips_remaining: 0, trips_used: 3, last_session_id: null })
    const r = await checkGenerationAllowed()
    expect(r).toEqual({ allowed: true, userId: 'u1', tier: 'free', remaining: null })
    expect(admin.from).not.toHaveBeenCalled()
  })
  test('anonymous is still reported as not_authenticated (the route decides what anonymous may do)', async () => {
    server.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect(await checkGenerationAllowed()).toEqual({ allowed: false, reason: 'not_authenticated' })
  })
  test('no credit is consumed', async () => {
    const chain = entitlementRow({ tier: 'free', trips_remaining: 3, trips_used: 0 })
    await consumeOneTrip('u1')
    expect(admin.from).not.toHaveBeenCalled()
    expect(chain.update).not.toHaveBeenCalled()
  })
  test('the plan state says "no limit" (is_subscriber) so the client shows no quota and no paywall', async () => {
    const s = await getPlanState('u1')
    expect(s.is_subscriber).toBe(true)
    expect(admin.from).not.toHaveBeenCalled()
  })
})

describe('paid plans ON (original behaviour intact)', () => {
  beforeEach(() => { process.env.PAID_PLANS_ENABLED = 'true' })
  test('0 credits on the free tier is blocked with no_credits', async () => {
    entitlementRow({ tier: 'free', trips_remaining: 0, trips_used: 3, last_session_id: null })
    expect(await checkGenerationAllowed()).toEqual({ allowed: false, reason: 'no_credits', tier: 'free' })
  })
  test('explorer is always allowed', async () => {
    entitlementRow({ tier: 'explorer', trips_remaining: 0, trips_used: 9, last_session_id: null })
    expect(await checkGenerationAllowed()).toMatchObject({ allowed: true, tier: 'explorer', remaining: null })
  })
  test('a credit is consumed', async () => {
    const chain = entitlementRow({ tier: 'free', trips_remaining: 3, trips_used: 0 })
    await consumeOneTrip('u1')
    expect(chain.update).toHaveBeenCalledWith(expect.objectContaining({ trips_remaining: 2, trips_used: 1 }))
  })
})
