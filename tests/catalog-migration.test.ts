/**
 * /experiencias and /hoteles are built from the design foundation (components/design). The old catalog
 * components (CatalogCard, Chip, FilterPanel, PageHeader) are gone, there are no colour literals or
 * inline styles on these pages, and every GA4 call is exactly the one the pages made before.
 */
import fs from 'fs'
import path from 'path'

const root = path.join(__dirname, '..')
let failed = 0
function ok(name: string, cond: boolean, detail = '') {
  if (cond) console.log(`ok   ${name}`)
  else { failed++; console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`) }
}
const read = (f: string) => fs.readFileSync(path.join(root, f), 'utf-8')
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')

const FILES = [
  'components/experiences/ExperiencesHub.tsx',
  'components/hotels/HotelsClient.tsx',
  'components/hotels/NeighborhoodsSection.tsx',
  'components/hotels/SmartFindsSection.tsx',
  'components/hotels/PlannerBridgeCTA.tsx',
  'components/catalog/ResultsBar.tsx',
  'components/catalog/PlanButton.tsx',
  'components/catalog/PlanTray.tsx',
  'app/[locale]/hotels/page.tsx',
  'app/[locale]/experiences/page.tsx',
]
const bad = (re: RegExp) => FILES.filter(f => re.test(strip(read(f))))

ok('replaced catalog components are deleted', ['CatalogCard', 'Chip', 'FilterPanel', 'PageHeader', 'DestinationBanner'].every(n => !fs.existsSync(path.join(root, `components/catalog/${n}.tsx`))))
ok('no hex colour literals', bad(/#[0-9a-fA-F]{3,8}\b/).length === 0, bad(/#[0-9a-fA-F]{3,8}\b/).join(', '))
ok('no rgb()/rgba() colour numbers', bad(/rgba?\(\s*\d/).length === 0, bad(/rgba?\(\s*\d/).join(', '))
ok('no inline style colours or fonts', bad(/style=\{\{[^}]*(?:color|background|fontFamily|border)/i).length === 0, bad(/style=\{\{[^}]*(?:color|background|fontFamily|border)/i).join(', '))
ok('no hardcoded Tailwind colour brackets', bad(/(?:bg|text|border|from|via|to|fill|stroke|ring|shadow)-\[(?:#|rgb)/).length === 0, bad(/(?:bg|text|border|from|via|to|fill|stroke|ring|shadow)-\[(?:#|rgb)/).join(', '))
ok('no legacy label classes (sec-label, btn-solid, btn-outline)', bad(/sec-label|btn-solid|btn-outline/).length === 0)

const uses = (f: string, names: string[]) => names.every(n => new RegExp(`\\b${n}\\b`).test(read(f)))
// docs/design/page-rules.md: hero, one-row filter, destination headers, compact cards with text links, closing block.
ok('Experiencias uses PageHero, FilterPanel row, Chip, DestinationGroupHeader, CatalogItem, TextLink, ClosingBlock', uses('components/experiences/ExperiencesHub.tsx', ['PageHero', 'FilterPanel', 'Chip', 'DestinationGroupHeader', 'CatalogItem', 'TextLink', 'ClosingBlock']) && /variant="row"/.test(read('components/experiences/ExperiencesHub.tsx')))
ok('Hoteles uses PageHero, FilterPanel row, Chip, DestinationGroupHeader, CatalogItem, TextLink', uses('components/hotels/HotelsClient.tsx', ['PageHero', 'FilterPanel', 'Chip', 'DestinationGroupHeader', 'CatalogItem', 'TextLink']) && /variant="row"/.test(read('components/hotels/HotelsClient.tsx')))
ok('Hoteles: the newsletter sits above the closing block, which is the last section', (() => { const p = read('app/[locale]/hotels/page.tsx'); return p.indexOf('<NewsletterEndOfGuide') < p.indexOf('<PlannerBridgeCTA') })())
ok('Hoteles ends with the ClosingBlock', /ClosingBlock/.test(read('components/hotels/PlannerBridgeCTA.tsx')))
ok('no filled button inside the lists (card actions are text links)', ['components/experiences/ExperiencesHub.tsx', 'components/hotels/HotelsClient.tsx'].every(f => !/<Button[^>]*\bonClick=\{\(\) => track/.test(read(f))))
ok('book links carry a descriptive aria-label', /card\.bookLabel/.test(read('components/experiences/ExperiencesHub.tsx')) && /card\.bookLabel/.test(read('components/hotels/HotelsClient.tsx')))
ok('both pages feed the mobile filter sheet (activeFilters + resultsCount + labels)', ['components/experiences/ExperiencesHub.tsx', 'components/hotels/HotelsClient.tsx'].every(f => /activeFilters=\{activeFilters\}/.test(read(f)) && /resultsCount=\{visible\.length\}/.test(read(f)) && /sheet\.showResults/.test(read(f))))

// Both lists are grouped by destination: one header card per destination, its items below; position stays the
// index in the overall visible list.
for (const f of ['components/experiences/ExperiencesHub.tsx', 'components/hotels/HotelsClient.tsx'])
  ok(`${path.basename(f)} groups by destination and keeps the overall position`, /pos: i \+ 1/.test(read(f)) && /groups\.map\(g =>/.test(read(f)) && /DestinationGroupHeader/.test(read(f)) && /rank\.get/.test(read(f)))

// GA4: the exact tracking calls of the pages before the migration (copied from main).
const CALLS: Record<string, string[]> = {
  'components/experiences/ExperiencesHub.tsx': [
    'trackBookClick(e, pos, lang)', 'trackGuideClick(e, pos, lang)', 'trackListView(lang, experiences.length)',
    'trackPlanBook(x, pos, lang)', 'trackPlanChange(now ? \'add\' : \'remove\', entry, next.length, lang)',
    "trackPlanHandoff(slug, count, mixed, 'panel', lang)", "trackPlannerCta(conciergeDestination?.slug ?? null, 'experience_hub', lang)",
    'trackFilterChange(lang, filters, clean, filterExperiences(experiences, clean).length)',
  ],
  'components/hotels/HotelsClient.tsx': [
    'trackHotelBook(list[i], i + 1, l)', 'trackHotelFilter(lang, filters, next, filterHotels(hotels, next).length)',
    'trackPlanBook(x, pos, lang)', "trackPlanChange(now ? 'add' : 'remove', entry, next.length, lang)",
    "trackPlanHandoff(slug, count, mixed, 'panel', lang)",
  ],
}
for (const [f, calls] of Object.entries(CALLS)) {
  const src = read(f)
  for (const c of calls) ok(`${path.basename(f)} keeps ${c.split('(')[0]}(…)`, src.includes(c), c)
  const found = (src.match(/\btrack[A-Z][A-Za-z]*\(/g) ?? []).filter(m => m !== 'trackPlan(').length
  ok(`${path.basename(f)} makes no new tracking call`, found === calls.length, `${found} calls, expected ${calls.length}`)
}
ok('PlanTray still reports book and handoff', /onBook\?\.\(e, items\.indexOf\(e\) \+ 1\)/.test(read('components/catalog/PlanTray.tsx')) && /onHandoff\?\.\(dest\.slug, items\.length, dest\.mixed\)/.test(read('components/catalog/PlanTray.tsx')))

console.log(`catalog-migration: ${failed === 0 ? 'all passed' : `${failed} failed`}`)
process.exit(failed ? 1 : 0)
