/**
 * components/hotels/SmartFindsSection.tsx
 *
 * "Smart finds" panel on the Hotels index. Horizontal scrolling row of
 * editorial product cards lifted from lib/smart-finds.ts. Same visual
 * language as the rest of the Hotels page — same eyebrow + headline
 * pattern, same outlined card chrome.
 *
 * Card anatomy (top to bottom):
 *   · Category eyebrow (Manrope mono-ish, sage, uppercase)
 *   · Emoji glyph (large, visual anchor)
 *   · Brand name (uppercase, mono, sage)
 *   · Product name (Manrope 800)
 *   · Outlined tag pill
 *   · Opinion paragraph (truncated by line-height)
 *   · Price · where + "Ver →" CTA
 *
 * Bilingual: only the section headers + the CTA flip locales. Product
 * copy stays in Spanish until EN translations are added — same pattern
 * as the worldcup-stays data on the same page.
 */

import {
  getProducts,
  type Product as SmartFind,
  type SmartFindCategory,
} from '../../lib/smart-finds'
import { ProductTile, SectionTitle, TextLink } from '../design'
import { storeName } from '../smart-finds/store'
import { toSentenceCase } from '../smart-finds/text'

const CATEGORY_LABEL: Record<SmartFindCategory, { es: string; en: string }> = {
  avion:      { es: 'El kit del avión',          en: 'The flight kit'            },
  organizado: { es: 'El sistema',                en: 'The system'                },
  conectado:  { es: 'Internet y corriente',      en: 'Power and connectivity'    },
  familia:    { es: 'Viajar con niños',          en: 'Traveling with kids'       },
}

interface Props {
  locale: 'es' | 'en'
}

export default async function SmartFindsSection({ locale }: Props) {
  const isES = locale === 'es'

  // Pull every active product, then filter to the hotels-strip surface.
  // Replaces the static `getProductsBySurface('hotels-strip')` call —
  // editorial control now lives in Supabase Studio (toggle the
  // `surfaces` array on sf_products to add/remove from this strip).
  const allProducts = await getProducts()
  const SMART_FINDS = allProducts.filter(p => p.surfaces?.includes('hotels-strip'))

  const L = {
    eyebrow:   isES ? 'Smart finds'                                       : 'Smart finds',
    headline:  isES ? 'Cosas que sí usamos en cada viaje'                 : 'Things we actually use every trip',
    sub:       isES
      ? 'Productos de viaje que pasamos por nuestros propios viajes — no listas patrocinadas.'
      : 'Travel products that survived our own trips — not sponsored lists.',
    cta:       isES ? 'Ver en'                                            : 'View on',
  }

  return (
    <section className="pb-16">
      <div className="page-inner">
        <div className="mb-7">
          <SectionTitle eyebrow={L.eyebrow} lede={L.sub}>{L.headline}</SectionTitle>
        </div>

        {/* Horizontal-scroll card row.
            Why horizontal: 9 products is too many for a grid without
            crowding the rest of the page. Scroll keeps the section
            compact + invites browsing. */}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
          {SMART_FINDS.map(p => (
            <SmartFindCard
              key={p.id}
              product={p}
              categoryLabel={CATEGORY_LABEL[p.category ?? 'organizado'][locale]}
              cta={L.cta}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────

interface CardProps {
  product:       SmartFind
  categoryLabel: string
  cta:           string
}

function SmartFindCard({ product, categoryLabel, cta }: CardProps) {
  const hasLink = product.link && product.link !== '#'
  const store = storeName(product.where)
  return (
    <ProductTile
      className="w-[280px] flex-none snap-start"
      sizes="280px"
      eyebrow={categoryLabel}
      {...(product.image ? { image: { src: product.image, alt: `${product.brand} ${product.name}` } } : {})}
      {...(!product.image && product.emoji ? { media: <div aria-hidden="true" className="flex h-[72px] items-center justify-center bg-sand text-[32px] leading-none">{product.emoji}</div> } : {})}
      brand={product.brand}
      name={product.name}
      tag={toSentenceCase(product.tag)}
      opinion={product.opinion}
      opinionLines={5}
      price={product.price}
      where={product.where}
      action={
        <TextLink
          href={hasLink ? product.link : '#'}
          {...(hasLink ? { target: '_blank', rel: 'noopener noreferrer sponsored' } : {})}
          arrow="↗"
          aria-label={`${cta} ${store}: ${product.brand} ${product.name}`}
          className="flex-none whitespace-nowrap"
        >{cta} {store}</TextLink>
      }
    />
  )
}
