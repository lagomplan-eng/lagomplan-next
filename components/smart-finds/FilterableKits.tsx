'use client'

/**
 * components/smart-finds/FilterableKits.tsx
 *
 * Client island that owns the persona-filter state for the Smart Finds page. Renders the filter chips (design
 * `Chip`, aria-pressed) with the kit count, and the filtered list of KitSections.
 *
 * Why a client island instead of the whole page going client:
 *   - The page's masthead, pain strip, newsletter and closing block are static and stay server-rendered (SSR/SEO)
 *   - `generateMetadata` stays a server export in page.tsx
 *   - Only the kit list re-renders on filter changes
 */

import { useMemo, useState } from 'react'
import type { Kit, Persona, Product } from '../../lib/smart-finds'
import { Chip } from '../design'
import KitSection from './KitSection'

type FilterId = 'all' | Persona

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all',      label: 'Todos'    },
  { id: 'familias', label: 'Familias' },
  { id: 'parejas',  label: 'Escapadas' },
  { id: 'fan',      label: 'Fans'     },
]

interface Props {
  kits:          Kit[]
  productsById?: Record<string, Product>
}

export default function FilterableKits({ kits, productsById }: Props) {
  const [active, setActive] = useState<FilterId>('all')

  const visible = useMemo(
    () => (active === 'all' ? kits : kits.filter(k => k.persona === active)),
    [kits, active],
  )

  const countLabel = `${visible.length} ${visible.length === 1 ? 'kit' : 'kits'}`

  return (
    <div>
      <div role="group" aria-label="Filtrar kits" className="mb-2 flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <Chip key={f.id} label={f.label} selected={f.id === active} onClick={() => setActive(f.id)} />
        ))}
      </div>

      <p aria-live="polite" className="m-0 mb-14 font-sans text-tiny text-label">{countLabel}</p>

      {visible.length === 0 ? (
        <p className="m-0 py-12 text-center font-sans text-body text-label">Sin kits para esta selección.</p>
      ) : (
        visible.map((kit, i) => (
          <div key={kit.id}>
            <KitSection kit={kit} isLast={i === visible.length - 1} productsById={productsById} />
            {i < visible.length - 1 && (
              <div aria-hidden="true" className="my-20 flex justify-center font-sans text-tiny text-label">✦</div>
            )}
          </div>
        ))
      )}
    </div>
  )
}
