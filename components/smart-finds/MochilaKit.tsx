'use client'

/**
 * components/smart-finds/MochilaKit.tsx
 *
 * Renders a 'systems' kit (currently only Kit 02 "La mochila"): tab
 * row at top, active system body below. Tab state is local; switching
 * tabs is instant — no transition / no fetch.
 *
 * On mobile (<640px) the tab row scrolls horizontally instead of
 * wrapping so the visual rhythm stays a single line of pills.
 *
 * Client component for the tab state.
 */

import { useState } from 'react'
import type { Kit, System } from '../../lib/smart-finds'
import { resolveProductRefs } from '../../lib/smart-finds'
import ProductCard from './ProductCard'
import HeroCard from './HeroCard'
import type { Product } from '../../lib/smart-finds'

interface Props {
  kit:           Kit
  productsById?: Record<string, Product>
}

export default function MochilaKit({ kit, productsById }: Props) {
  if (kit.content.type !== 'systems') return null
  const systems = kit.content.systems
  const [activeId, setActiveId] = useState(systems[0]?.id ?? '')
  const active = systems.find(s => s.id === activeId) ?? systems[0]

  return (
    <div>
      {/* Tab bar: horizontal scroll on narrow viewports */}
      <div role="tablist" className="mb-8 flex overflow-x-auto border-b border-line-sage [scrollbar-width:none]">
        {systems.map(sys => {
          const isActive = sys.id === active.id
          return (
            <button
              key={sys.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(sys.id)}
              className={`-mb-px flex-none whitespace-nowrap border-0 border-b-2 bg-transparent px-6 py-3 font-sans text-tiny font-semibold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fjord ${isActive ? 'border-pine text-pine' : 'border-transparent text-label'}`}
            >
              {sys.label}
            </button>
          )
        })}
      </div>

      {/* Active system body */}
      <SystemContent system={active} productsById={productsById} />
    </div>
  )
}

// ── System body ─────────────────────────────────────────────────────────────

function SystemContent({
  system,
  productsById,
}: {
  system:        System
  productsById?: Record<string, Product>
}) {
  // Flat products at the system level
  const flatProducts = system.products
    ? resolveProductRefs(system.products, productsById)
    : []

  // Sub-grouped products
  const subSections = system.subSections ?? []

  return (
    <div>
      {system.note && (
        <p className="m-0 mb-5 font-sans text-small text-label">{system.note}</p>
      )}

      {flatProducts.length > 0 && (
        <ProductRow products={flatProducts} />
      )}

      {subSections.map(sub => {
        const products = resolveProductRefs(sub.products, productsById)
        return (
          <div key={sub.label} className="mb-7">
            <p className="m-0 mb-4 border-b border-line-sage pb-2.5 font-sans text-tiny font-semibold uppercase tracking-[0.12em] text-label">{sub.label}</p>
            <ProductRow products={products} />
          </div>
        )
      })}
    </div>
  )
}

// ── Resolved-product row ───────────────────────────────────────────────────
// Picks the hero (if any) and renders it as HeroCard above, with the
// remaining products in a 1/2/3-column grid that collapses on mobile.

function ProductRow({ products }: { products: { product: Product; hero?: boolean }[] }) {
  const heroIx = products.findIndex(p => p.hero)
  const hero   = heroIx >= 0 ? products[heroIx] : null
  const rest   = heroIx >= 0
    ? products.filter((_, i) => i !== heroIx)
    : products

  // Cap at 3 columns to match the prototype; 1 column when there's
  // only one product (avoids a left-aligned narrow card on a wide grid).
  const cols = Math.min(rest.length || 1, 3)
  const colClass =
    cols === 3 ? 'grid grid-cols-3 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1' :
    cols === 2 ? 'grid grid-cols-2 max-[640px]:grid-cols-1' :
                 'grid grid-cols-1'

  return (
    <div>
      {hero && (
        <div className={rest.length > 0 ? 'mb-4' : ''}>
          <HeroCard product={hero.product} />
        </div>
      )}
      {rest.length > 0 && (
        <div className={`${colClass} gap-4`}>
          {rest.map(p => <ProductCard key={p.product.id} product={p.product} />)}
        </div>
      )}
    </div>
  )
}
