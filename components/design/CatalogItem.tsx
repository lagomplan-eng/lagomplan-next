/**
 * components/design/CatalogItem.tsx
 *
 * Compact catalog card (experiences, hotels; docs/design/page-rules.md): white, 1px sage border, radius 12,
 * padding 20. Title 18 / 700, 2-line description, tags as plain sage text, actions as bold pine text links
 * (use <TextLink>), never filled buttons. Extra attributes (id, data-*) go on the article.
 */
import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

interface Props extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'className' | 'children'> {
  title: string
  description?: string
  /** Rendered as plain sage text, joined with " · ". */
  tags?: string[]
  /** Shown at the right of the title row (the plan button). */
  aside?: ReactNode
  /** Links row. */
  actions?: ReactNode
  /** Small line under the links (provider). */
  note?: string
  className?: string
}

export default function CatalogItem({ title, description, tags, aside, actions, note, className, ...rest }: Props) {
  return (
    <article {...rest} data-card="catalog-item" className={cx('flex flex-col gap-3 rounded-info border border-line-sage bg-white p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="m-0 font-sans text-[18px] font-bold leading-[1.35] text-pine [text-wrap:balance]">{title}</h3>
        {aside}
      </div>
      {description && <p className="m-0 line-clamp-2 font-sans text-small leading-[1.6] text-ink-card">{description}</p>}
      {tags && tags.length > 0 && <p className="m-0 font-sans text-small text-sage-text">{tags.join(' · ')}</p>}
      {actions && <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">{actions}</div>}
      {note && <p className="m-0 font-sans text-tiny text-label">{note}</p>}
    </article>
  )
}
