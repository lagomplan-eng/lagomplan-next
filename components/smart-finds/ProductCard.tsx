'use client'

/**
 * components/smart-finds/ProductCard.tsx
 *
 * Product card of a kit (docs/design/page-rules.md): <ProductTile> with the "Ver en Amazon ↗" text link.
 * The photo sits on cream (4:3, contain); products without a photo keep the 72px icon panel.
 * Analytics: events.affiliateClicked on the link, exactly as before (surface 'smart-finds-card').
 */

import type { Product } from '../../lib/smart-finds'
import { ProductTile, TextLink } from '../design'
import IconZone from './IconZone'
import { toSentenceCase } from './text'
import { storeName } from './store'
import { events } from '../../lib/analytics'
import { providerFromUrl } from '../../lib/analytics/provider'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const store = storeName(product.where)
  return (
    <ProductTile
      {...(product.image
        ? { image: { src: product.image, alt: `${product.brand} ${product.name}` } }
        : { media: <IconZone product={product} idPrefix="d" /> })}
      brand={product.brand}
      name={product.name}
      tag={toSentenceCase(product.tag)}
      opinion={product.opinion}
      price={product.price}
      where={product.where}
      action={
        <TextLink
          href={product.link}
          target="_blank"
          rel="noopener noreferrer sponsored"
          arrow="↗"
          aria-label={`Ver en ${store}: ${product.brand} ${product.name}`}
          className="flex-none whitespace-nowrap"
          onClick={() => events.affiliateClicked({
            provider: providerFromUrl(product.link),
            surface: 'smart-finds-card',
            category: 'product',
            href: product.link,
            meta: { product_id: product.id, brand: product.brand },
          })}
        >Ver en {store}</TextLink>
      }
    />
  )
}
