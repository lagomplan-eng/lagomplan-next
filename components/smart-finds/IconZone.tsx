/**
 * components/smart-finds/IconZone.tsx
 *
 * The top panel of a product that has no photo: the sand panel with a dotted pine pattern and the product's SVG
 * glyph centred. Products WITH a photo never use this: <ProductTile> / <HeroCard> render the photo on cream.
 *
 * Pure render: safe in Server Components.
 */

import type { Product } from '../../lib/smart-finds'
import { ICONS } from '../../lib/smart-finds'

interface Props {
  product: Product
  /** Panel height in px (72 on cards). */
  height?: number
  /** Prefix for the SVG pattern id so two zones for the same product on one page don't collide. */
  idPrefix?: string
}

const PINE = 'rgb(var(--pine-rgb))'

export default function IconZone({ product, height = 72, idPrefix = 'd' }: Props) {
  const renderIcon = product.icon ? ICONS[product.icon] : null
  const patternId = `${idPrefix}${product.id}`
  return (
    <div style={{ height }} className="relative flex w-full flex-none items-center justify-center overflow-hidden bg-sand">
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-30">
        <defs>
          <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="8" r=".6" fill="rgb(var(--pine-rgb) / 0.19)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      {renderIcon && <div className="relative opacity-80">{renderIcon(PINE)}</div>}
    </div>
  )
}
