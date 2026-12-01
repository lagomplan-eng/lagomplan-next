/**
 * app/[locale]/smart-finds/familias/page.tsx
 *
 * Smart Finds — Vol. 01 · Familias.
 *
 * Static segment that takes precedence over the generic
 * /smart-finds/[slug] stub. Renders the masthead, pain strip, three
 * kit sections, planner CTA, and the inline newsletter capture.
 *
 * Nav + Footer are inherited from app/[locale]/layout.tsx — we don't
 * remount them here.
 */

import type { Metadata } from 'next'
import type { Locale }   from '../../../../i18n'
import { BASE_URL, buildOpenGraph } from '../../../../lib/seo'
import { getRoute } from '../../../../lib/routes'
import { getKits, getProducts } from '../../../../lib/smart-finds'
import FilterableKits    from '../../../../components/smart-finds/FilterableKits'
import PainStrip, { type PainStripItem } from '../../../../components/smart-finds/PainStrip'
import EmailSignup       from '../../../../components/smart-finds/EmailSignup'
import PageViewHook      from '../../../../components/smart-finds/PageViewHook'
import { ClosingBlock, PageHero } from '../../../../components/design'

// ISR — the catalog is editorial content that changes infrequently. One-hour
// revalidation keeps Studio edits visible within an hour without thrashing
// the cache on every request. Cmd: change a product in Studio → wait ≤1 h →
// page reflects the new copy. Force a faster propagation by re-deploying or
// hitting the revalidation endpoint if/when we add one.
export const revalidate = 3600

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const isES = locale === 'es'

  // Correction: an earlier pass here assumed "familias" was the literal
  // segment in both locales, based only on the physical folder name
  // (app/[locale]/smart-finds/familias/). That was wrong — this route's
  // real localized path is next-intl's own routing layer (i18n.ts
  // `pathnames`), a separate source of truth from lib/routes.ts's
  // ROUTE_MAP (which doesn't have an entry for this page at all).
  // i18n.ts maps '/smart-finds/familias' → { es: '/smart-finds/familias',
  // en: '/smart-finds/families' } — confirmed empirically: GET
  // /en/smart-finds/familias 307-redirects (next-intl correcting the
  // mismatched locale/segment pair) to /en/smart-finds/families, which is
  // the one that actually returns 200 with this page's real content.
  const esUrl = `${BASE_URL}${getRoute('es', 'smartFindsIndex')}/familias`
  const enUrl = `${BASE_URL}${getRoute('en', 'smartFindsIndex')}/families`
  const canonicalUrl = isES ? esUrl : enUrl

  return {
    title: isES
      ? 'Smart Finds: Kits Curados para Viajar Bien | Lagomplan'
      : 'Smart Finds: Curated Travel Kits | Lagomplan',
    description: isES
      ? 'Nueve kits curados para viajar bien. Lo que sí llevar, por qué, y dónde conseguirlo — para familias, parejas y fans del fútbol.'
      : 'Nine curated kits for traveling well. What to actually pack, why, and where to find it — for families, couples, and football fans.',
    alternates: {
      canonical: canonicalUrl,
      languages: { es: esUrl, en: enUrl, 'x-default': esUrl },
    },
    openGraph: buildOpenGraph(locale, { url: canonicalUrl }),
  }
}

// Pain-strip trio — one quote per persona, fixed regardless of filter
// selection. Surfaces the audience mapping at the top of the page.
const PAIN_TRIO: PainStripItem[] = [
  { kitId: 'sin-perder-a-nadie', quote: 'El taxi no acepta la carriola'         },
  { kitId: 'en-las-gradas',      quote: 'La entrada costó lo que costó'         },
  { kitId: 'el-viaje-grande',    quote: 'Primera vez cruzando para ver un partido' },
]

export default async function Page({ params }: Props) {
  const { locale } = await params
  const isES = locale === 'es'

  // DB-backed catalog. Pulls from Supabase via the public-read RLS path —
  // see lib/smart-finds/db.ts. With revalidate=3600 the result is cached at
  // the edge for an hour; Studio edits propagate within that window.
  //
  // Products are fetched in parallel with kits + indexed by ID. The resolver
  // (resolveFlatKit / resolveProductRefs) prefers this map over the static
  // PRODUCTS constant so the new DB-only product IDs (kits seeded
  // 2026-06-01) resolve correctly.
  const [kits, products] = await Promise.all([getKits(), getProducts()])
  const productsById: Record<string, (typeof products)[number]> =
    Object.fromEntries(products.map(p => [p.id, p]))

  return (
    <main className="min-h-screen bg-cream pt-[100px] text-pine">
      {/* Analytics: kit page view (Meta ViewContent + GA view_item) */}
      <PageViewHook kitId="familias" locale={isES ? 'es' : 'en'} persona="familias" />

      <div className="mx-auto max-w-[1280px] px-[18px] pb-24 pt-8 md:px-6">
        {/* Hero: title + sentence on the left, the editor's note as a quote card on the right (the only Fraunces italic). */}
        <PageHero
          eyebrow={`${isES ? 'Smart Finds / Familias' : 'Smart Finds / Families'} · Vol. 01 · 2026`}
          title={<>Smart<br />Finds</>}
          body={isES
            ? 'Nueve kits curados para viajar bien. Lo que sí llevar, por qué, y dónde conseguirlo.'
            : 'Nine curated kits for traveling well. What to actually pack, why, and where to find it.'}
          visual={
            <figure data-editor-note className="m-0 w-full max-w-[520px] rounded-info border border-line-sage bg-white p-8 max-md:p-6">
              <figcaption className="mb-4 font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-sage-text">{isES ? 'Nota de la editora' : 'Editor’s note'}</figcaption>
              <blockquote className="m-0 font-display text-[22px] font-medium italic leading-[1.55] text-pine">{isES
                ? '“Viajar con un toddler y un bebé no es un viaje más difícil. Es una categoría distinta. Esta selección la construimos para eso.”'
                : '“Traveling with a toddler and a baby isn’t a harder trip. It’s a different category. This selection was built for that.”'}</blockquote>
              <p className="m-0 mt-5 font-sans text-tiny text-label">{isES
                ? '✱ Usamos enlaces de afiliados. Sin costo para ti.'
                : '✱ Affiliate links. No cost to you.'}</p>
            </figure>
          }
        />

        {/* 2-metric strip: the kit count comes from the data, so it always matches the filter's count. */}
        <dl className="m-0 mt-10 flex gap-14">
          {([
            [String(kits.length).padStart(2, '0'), isES ? 'kits curados' : 'curated kits'],
            ['0',  isES ? 'patrocinios pagados' : 'paid sponsorships'],
          ] as const).map(([n, l]) => (
            <div key={l}>
              <dd className="m-0 font-sans text-[28px] font-bold leading-none text-pine">{n}</dd>
              <dt className="mt-1 font-sans text-tiny text-label">{l}</dt>
            </div>
          ))}
        </dl>

        {/* Pain strip: 3 curated quotes, one per persona, as plain chips. Fixed regardless of the filter. */}
        <div className="mb-14 mt-10">
          <PainStrip items={PAIN_TRIO} kits={kits} />
        </div>

        {/* Filterable kit list: client island for the persona filter state. */}
        <FilterableKits kits={kits} productsById={productsById} />

        {/* Newsletter */}
        <section className="mt-20 grid grid-cols-2 items-center gap-12 max-[820px]:grid-cols-1">
          <div>
            <p className="m-0 mb-3 font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-sage-text">{isES ? 'El itinerario' : 'The newsletter'}</p>
            <h2 className="m-0 font-sans text-[28px] font-bold leading-[1.15] text-pine">{isES
              ? <>Nuevos kits y guías,<br />directo a tu correo</>
              : <>New kits and guides,<br />straight to your inbox</>}</h2>
            <p className="m-0 mt-3 font-sans text-body text-ink-body">{isES
              ? 'Sin spam. Una vez por semana, desde la perspectiva de alguien que viaja con niños.'
              : 'No spam. Once a week, from someone who travels with kids.'}</p>
          </div>
          <div>
            <EmailSignup locale={isES ? 'es' : 'en'} />
          </div>
        </section>

        {/* Closing block: the page's last section and its only dark button. */}
        <ClosingBlock
          className="mt-20"
          title={isES ? '¿Ya tienes el itinerario?' : 'Got the itinerary?'}
          body={isES
            ? 'El mejor kit de viaje no sirve de nada si no sabes adónde vas. Genera tu plan completo en 60 segundos.'
            : 'The best travel kit is useless without a plan. Generate your full itinerary in 60 seconds.'}
          cta={{ label: isES ? 'Planea con IA →' : 'Plan with AI →', href: isES ? '/es/planificador' : '/en/planner' }}
        />
      </div>
    </main>
  )
}
