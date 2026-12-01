/**
 * components/smart-finds/PainStrip.tsx
 *
 * Three pain quotes, one per persona, as a light row of plain chips; each anchors to its kit section.
 * (It used to be a dark pine band; docs/design/page-rules.md has one dark element per section, and this is not it.)
 * The page picks which 3 quotes to surface, so this component is data-driven.
 *
 * Server component: no interactivity beyond the anchor link.
 */

import type { Kit } from '../../lib/smart-finds'

export interface PainStripItem {
  /** Kit ID to anchor-link to (#<id>). */
  kitId: string
  /** Curated pain quote; does not have to match kit.painMoment. */
  quote: string
}

interface Props {
  items: PainStripItem[]
  /** Full kit list, used to resolve the kit title shown after the quote. */
  kits: Kit[]
}

export default function PainStrip({ items, kits }: Props) {
  const byId = new Map(kits.map(k => [k.id, k]))
  return (
    <ul data-pain-strip className="m-0 flex list-none flex-wrap gap-3 p-0">
      {items.map(item => {
        const kit = byId.get(item.kitId)
        return (
          <li key={item.kitId}>
            <a
              href={`#${item.kitId}`}
              className="inline-flex min-h-chip flex-wrap items-center gap-x-2 rounded-2xl border border-line-sage bg-white px-4 py-2 font-sans text-small text-pine no-underline transition-colors hover:border-pine/20 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fjord"
            >
              <span>&ldquo;{item.quote}&rdquo;</span>
              {kit && <span className="font-semibold text-sage-text">{kit.title} <span aria-hidden="true">→</span></span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
