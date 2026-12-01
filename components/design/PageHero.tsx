/**
 * components/design/PageHero.tsx
 *
 * The hero of every catalog / landing page (docs/design/page-rules.md), split like home's.
 *   left   eyebrow (12 / 600 / 0.12em, uppercase, sage-text), H1 (60 / 700 / -1.5px, two lines),
 *          one sentence of body (16 / 1.7), optional outline button
 *   right  ONE object, 520px: an illustration (`image`), or any node (`visual`): a form, a quote card
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import Button from './Button'
import { cx } from './cx'

interface Props {
  eyebrow: string
  title: ReactNode
  body: string
  /** Optional outline button. */
  action?: { label: string; href: string }
  /** Right side: a destination illustration… */
  image?: { src: string; alt: string }
  /** …or any one object (form, quote card). Wins over `image`. */
  visual?: ReactNode
  className?: string
}

export default function PageHero({ eyebrow, title, body, action, image, visual, className }: Props) {
  const right = visual ?? (image && (
    <div className="relative aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-destination bg-sand shadow-soft">
      <Image key={image.src} src={image.src} alt={image.alt} fill priority sizes="(max-width: 768px) 100vw, 520px" className="object-cover" />
    </div>
  ))
  return (
    <header data-page-hero className={cx('grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,1fr)_520px] md:gap-12', className)}>
      <div className="flex flex-col">
        <p className="m-0 mb-3 font-sans text-[12px] font-semibold uppercase leading-[1.55] tracking-[0.12em] text-sage-text">{eyebrow}</p>
        <h1 className="m-0 mb-5 max-w-[11em] font-sans text-title text-pine [text-wrap:balance]">{title}</h1>
        <p className="m-0 max-w-[440px] font-sans text-[16px] leading-[1.7] text-ink-body">{body}</p>
        {action && <div className="mt-6"><Button variant="secondary" href={action.href}>{action.label}</Button></div>}
      </div>
      {right && <div className="flex justify-center md:justify-end">{right}</div>}
    </header>
  )
}
