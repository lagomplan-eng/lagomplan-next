/**
 * components/design/ProductTile.tsx
 *
 * Product card of Smart Finds (the kit pages and the strip on /hoteles; docs/design/page-rules.md):
 * white, 1px sage border, radius 12. The photo sits on cream (#FFF9F3), always the same 3:2 aspect, object-fit: contain.
 * Brand · name 18/700 · tag in plain sage text · opinion · price and store, and ONE text link as the action (`action`).
 * Without a photo (`media`), the caller supplies the top panel (the icon glyph).
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import { cx } from './cx'

interface Props {
  image?: { src: string; alt: string }
  /** Top panel for products without a photo (replaces the image). */
  media?: ReactNode
  /** Small line above the brand (the category on /hoteles). */
  eyebrow?: string
  brand: string
  name: string
  tag?: string
  opinion: string
  price: string
  where: string
  /** The text link (`TextLink`), with its own analytics. */
  action: ReactNode
  /** Clamp the opinion to N lines. */
  opinionLines?: 5
  className?: string
  /** Sizes hint for next/image. */
  sizes?: string
}

export default function ProductTile({ image, media, eyebrow, brand, name, tag, opinion, price, where, action, opinionLines, className, sizes = '(max-width: 720px) 100vw, 360px' }: Props) {
  return (
    <article data-card="product" className={cx('flex flex-col overflow-hidden rounded-info border border-line-sage bg-white', className)}>
      {image ? (
        <div className="relative aspect-[3/2] w-full flex-none bg-cream">
          <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-contain p-4 mix-blend-multiply" />
        </div>
      ) : media}
      <div className="flex flex-1 flex-col gap-2 p-5">
        {eyebrow && <p className="m-0 font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-sage-text">{eyebrow}</p>}
        <p className="m-0 font-sans text-tiny font-semibold uppercase tracking-[0.12em] text-sage-text">{brand}</p>
        <h3 className="m-0 font-sans text-[18px] font-bold leading-[1.35] text-pine [text-wrap:balance]">{name}</h3>
        {tag && <p className="m-0 font-sans text-small text-sage-text">{tag}</p>}
        <p className={cx('m-0 mt-1 flex-1 font-sans text-small leading-[1.6] text-ink-card', opinionLines === 5 && 'line-clamp-5')}>{opinion}</p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 font-sans text-small font-bold text-pine">{price}</p>
            <p className="m-0 mt-0.5 font-sans text-tiny text-label">{where}</p>
          </div>
          {action}
        </div>
      </div>
    </article>
  )
}
