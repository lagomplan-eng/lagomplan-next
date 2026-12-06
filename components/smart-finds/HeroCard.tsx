'use client'

/**
 * components/smart-finds/HeroCard.tsx
 *
 * The featured product of a kit: a horizontal card (photo on the left, on cream, 3:2, contain; stacked on mobile).
 * White, 1px sage border, radius 12. Same text link as the grid cards: "Ver en Amazon ↗".
 * Analytics: events.affiliateClicked, exactly as before (surface 'smart-finds-hero').
 */

import Image from 'next/image'
import type { Product } from '../../lib/smart-finds'
import { Tag, TextLink } from '../design'
import IconZone from './IconZone'
import { toSentenceCase } from './text'
import { storeName } from './store'
import { events } from '../../lib/analytics'
import { providerFromUrl } from '../../lib/analytics/provider'

interface Props {
  product: Product
}

export default function HeroCard({ product }: Props) {
  const store = storeName(product.where)
  return (
    <article data-card="product-hero" className="mb-4 flex flex-col overflow-hidden rounded-info border border-line-sage bg-white md:flex-row">
      {product.image ? (
        <div className="relative aspect-[3/2] w-full flex-none bg-cream md:w-[360px]">
          <Image src={product.image} alt={`${product.brand} ${product.name}`} fill sizes="(max-width: 768px) 100vw, 360px" className="object-contain p-4 mix-blend-multiply" />
        </div>
      ) : (
        <div className="w-full flex-none md:w-[360px]"><IconZone product={product} height={240} idPrefix="h" /></div>
      )}

      <div className="flex flex-1 flex-col justify-center gap-2 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="m-0 font-sans text-tiny font-semibold uppercase tracking-[0.12em] text-sage-text">{product.brand}</p>
          <Tag className="!px-3 !py-1 !text-tiny">Destacado</Tag>
        </div>
        <h3 className="m-0 font-sans text-[24px] font-bold leading-[1.2] text-pine [text-wrap:balance]">{product.name}</h3>
        <p className="m-0 font-sans text-small text-sage-text">{toSentenceCase(product.tag)}</p>
        <p className="m-0 mt-1 max-w-[520px] font-sans text-body text-ink-card">{product.opinion}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-2">
          <div>
            <p className="m-0 font-sans text-[16px] font-bold text-pine">{product.price}</p>
            <p className="m-0 mt-0.5 font-sans text-tiny text-label">{product.where}</p>
          </div>
          <TextLink
            href={product.link}
            target="_blank"
            rel="noopener noreferrer sponsored"
            arrow="↗"
            aria-label={`Ver en ${store}: ${product.brand} ${product.name}`}
            className="whitespace-nowrap"
            onClick={() => events.affiliateClicked({
              provider: providerFromUrl(product.link),
              surface: 'smart-finds-hero',
              category: 'product',
              href: product.link,
              meta: { product_id: product.id, brand: product.brand },
            })}
          >Ver en {store}</TextLink>
        </div>
      </div>
    </article>
  )
}
