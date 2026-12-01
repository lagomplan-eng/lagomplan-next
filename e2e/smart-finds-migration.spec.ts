/**
 * e2e/smart-finds-migration.spec.ts
 *
 * Smart Finds on the page rules: hero with the editor's quote card (Fraunces italic only there), no dark band,
 * persona chips filter the kits, product links read "Ver en <store> ↗", the closing block is the last section and
 * the only dark button below the hero, and the hotels strip uses the same cards.
 */
import { test, expect, type Page } from '@playwright/test'

async function setup(page: Page, path: string) {
  await page.addInitScript(() => {
    try { localStorage.setItem('lagomplan-consent', 'essential') } catch { /* ignore */ }
    const w = window as unknown as { __ga: unknown[]; gtag: (...a: unknown[]) => void }
    w.__ga = []
    w.gtag = (...a) => { w.__ga.push(JSON.parse(JSON.stringify(a))) }
    document.addEventListener('click', e => { if ((e.target as Element).closest?.('a')) e.preventDefault() }, true)
  })
  await page.goto(path)
  await page.waitForLoadState('networkidle')
}

// The catalog (kits, products) lives in Supabase: CI has no credentials, so the tests that need products skip there.
async function needsCatalog(page: Page, selector: string) {
  test.skip(await page.locator(selector).count() === 0, 'no Smart Finds catalog data in this environment (Supabase not configured)')
}

test.describe('/smart-finds/familias', () => {
  test('hero, quote card, chips, no dark band', async ({ page }) => {
    await setup(page, '/es/smart-finds/familias')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Smart')
    const quote = page.locator('[data-editor-note] blockquote')
    await expect(quote).toBeVisible()
    expect(await quote.evaluate(e => getComputedStyle(e).fontStyle)).toBe('italic')
    // Manrope everywhere else: nothing but the quote is italic Fraunces
    const fraunces = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(e => /fraunces/i.test(getComputedStyle(e).fontFamily) && !e.closest('blockquote') && e.children.length === 0 && (e.textContent ?? '').trim()).map(e => e.tagName + ':' + (e.textContent ?? '').slice(0, 20)))
    expect(fraunces).toEqual([])
    const strip = page.locator('[data-pain-strip] a').first()
    await expect(strip).toBeVisible()
    expect(await strip.evaluate(e => getComputedStyle(e).backgroundColor)).not.toBe('rgb(15, 58, 51)')
    expect(await page.locator('[data-pain-strip]').evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
  })

  test('the "kits curados" metric equals the filter count', async ({ page }) => {
    await setup(page, '/es/smart-finds/familias')
    await needsCatalog(page, 'main section[id]')
    const metric = Number((await page.locator('dl dd').first().innerText()).trim())
    const total = await page.locator('main section[id]').count()
    expect(metric).toBe(total)
    await expect(page.locator('p[aria-live="polite"]')).toHaveText(`${total} kits`)
  })

  test('persona chips filter the kits', async ({ page }) => {
    await setup(page, '/es/smart-finds/familias')
    await needsCatalog(page, 'main section[id]')
    const before = await page.locator('main section[id]').count()
    await page.getByRole('button', { name: 'Fans', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Fans', exact: true })).toHaveAttribute('aria-pressed', 'true')
    expect(await page.locator('main section[id]').count()).toBeLessThan(before)
  })

  test('product link: "Ver en <store> ↗", with its affiliate event', async ({ page }) => {
    await setup(page, '/es/smart-finds/familias')
    await needsCatalog(page, '[data-card="product-hero"]')
    const link = page.locator('[data-card="product-hero"] a[rel~="sponsored"]').first()
    await expect(link).toContainText(/^Ver en \w+/)
    await expect(link).toHaveAttribute('aria-label', /^Ver en \w+: /)
    await link.click()
    const calls = await page.evaluate(() => (window as unknown as { __ga: unknown[][] }).__ga)
    expect(calls.some(c => c[0] === 'event' && c[1] === 'affiliate_clicked')).toBe(true)
  })

  test('the closing block is last and the only dark button below the hero', async ({ page }) => {
    await setup(page, '/es/smart-finds/familias')
    const closing = page.locator('[data-closing-block]')
    await expect(closing.getByRole('link', { name: /Planea con IA/ })).toBeVisible()
    const lastSection = await page.locator('main > div > *').last().evaluate(e => e.hasAttribute('data-closing-block'))
    expect(lastSection).toBe(true)
    // dark filled controls inside main: just the closing block's button (the nav is outside main)
    const dark = await page.evaluate(() => [...document.querySelectorAll('main a, main button')].filter(e => getComputedStyle(e).backgroundColor === 'rgb(15, 58, 51)').length)
    expect(dark).toBe(1)
  })
})

test('/hoteles: the Smart Finds strip uses the same product cards', async ({ page }) => {
  await setup(page, '/es/hoteles')
  await needsCatalog(page, '[data-card="product"]')
  const card = page.locator('[data-card="product"]').first()
  await expect(card).toBeVisible()
  await expect(card.locator('a')).toContainText(/^Ver en \w+/)
  expect(await card.evaluate(e => getComputedStyle(e).borderTopWidth)).toBe('1px')
})
