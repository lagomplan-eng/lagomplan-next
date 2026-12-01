/**
 * Smart Finds (the kit page and the strip on /hoteles) follow docs/design/page-rules.md: shared components and tokens,
 * Manrope everywhere with Fraunces italic only in the editor's quote, no dark band, product photos on cream
 * (same aspect, contain), the "Ver en <store> ↗" text link, kit sections with eyebrow + H2, a closing block last,
 * and the same affiliate analytics as before.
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

const dir = 'components/smart-finds'
const FILES = [
  ...fs.readdirSync(path.join(root, dir)).filter(f => /\.tsx$/.test(f)).map(f => `${dir}/${f}`),
  'components/hotels/SmartFindsSection.tsx',
  'app/[locale]/smart-finds/familias/page.tsx',
]
const bad = (re: RegExp) => FILES.filter(f => re.test(strip(read(f))))

ok('the old hex-constant file is gone', !fs.existsSync(path.join(root, `${dir}/tokens.ts`)))
ok('no hex or rgb colour literals', bad(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/).length === 0, bad(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/).join(', '))
ok('no inline style colours or fonts', bad(/style=\{\{[^}]*(?:color|background|fontFamily|border)/i).length === 0, bad(/style=\{\{[^}]*(?:color|background|fontFamily|border)/i).join(', '))
ok('no font-display / var(--font-display) outside the editor quote', FILES.filter(f => /font-display/.test(strip(read(f)))).join() === 'app/[locale]/smart-finds/familias/page.tsx')
const page = read('app/[locale]/smart-finds/familias/page.tsx')
ok('the quote is Fraunces italic', /<blockquote[^>]*font-display[^>]*italic/.test(page))
ok('no text under 12px (no text-micro, no 8-11px arbitrary sizes)', bad(/text-micro|text-\[(?:[89]|1[01])px\]/).length === 0, bad(/text-micro|text-\[(?:[89]|1[01])px\]/).join(', '))
ok('the pain strip is no longer a dark band', !/bg-pine|PINE|background:/.test(strip(read(`${dir}/PainStrip.tsx`))))
ok('page: PageHero first, ClosingBlock last, newsletter above it', /<PageHero/.test(page) && page.indexOf('<EmailSignup') < page.indexOf('<ClosingBlock') && page.trimEnd().endsWith('}') && !/<\/ClosingBlock>[\s\S]*<EmailSignup/.test(page))
ok('kit sections: eyebrow + SectionTitle (H2 40/700)', /Eyebrow/.test(read(`${dir}/KitSection.tsx`)) && /SectionTitle/.test(read(`${dir}/KitSection.tsx`)))
ok('product photos: cream, 3:2, contain, in one shared tile', /bg-cream/.test(read('components/design/ProductTile.tsx')) && /aspect-\[3\/2\]/.test(read('components/design/ProductTile.tsx')) && /object-contain/.test(read('components/design/ProductTile.tsx')))
ok('cards and the hotels strip use ProductTile + TextLink "Ver en <store> ↗"', ['components/smart-finds/ProductCard.tsx', 'components/hotels/SmartFindsSection.tsx'].every(f => /ProductTile/.test(read(f)) && /TextLink/.test(read(f)) && /arrow="↗"/.test(read(f))))
ok('hero card uses TextLink with the store name', /TextLink/.test(read(`${dir}/HeroCard.tsx`)) && /storeName/.test(read(`${dir}/HeroCard.tsx`)))

// analytics: the exact calls of before the migration
ok('ProductCard keeps events.affiliateClicked (smart-finds-card)', /events\.affiliateClicked\(\{[\s\S]*surface: 'smart-finds-card'[\s\S]*category: 'product'[\s\S]*meta: \{ product_id: product\.id, brand: product\.brand \}/.test(read(`${dir}/ProductCard.tsx`)))
ok('HeroCard keeps events.affiliateClicked (smart-finds-hero)', /events\.affiliateClicked\(\{[\s\S]*surface: 'smart-finds-hero'[\s\S]*category: 'product'[\s\S]*meta: \{ product_id: product\.id, brand: product\.brand \}/.test(read(`${dir}/HeroCard.tsx`)))
ok('the kit count is computed from the data, not hardcoded', /String\(kits\.length\)\.padStart\(2, '0'\)/.test(page) && !/\['09'/.test(page))
ok('no kit count written in the copy (hero and meta)', !/Nueve|Nine/.test(page))
ok('PageViewHook kept on the page', /<PageViewHook kitId="familias"/.test(page))
ok('newsletter source unchanged', /source: 'smart-finds-familias'/.test(read(`${dir}/EmailSignup.tsx`)))
ok('store name helper', (() => { const s = read(`${dir}/store.ts`); return /first/.test(s) })())

console.log(failed ? `smart-finds-migration: ${failed} failed` : 'smart-finds-migration: all passed')
process.exit(failed ? 1 : 0)
