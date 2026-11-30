/**
 * components/design/ClosingBlock.tsx
 *
 * The closing block every page ends with (docs/design/page-rules.md): a white card, H2 28 / 700, one sentence,
 * one dark button. It is the page's only filled button below the hero.
 */
import type { ElementType } from 'react'
import Button from './Button'
import { cx } from './cx'

interface Props {
  title: string
  body: string
  cta: { label: string; href: string; as?: ElementType; onClick?: () => void }
  className?: string
}

export default function ClosingBlock({ title, body, cta, className }: Props) {
  return (
    <section data-closing-block className={cx('rounded-info border border-line-form bg-white p-8 shadow-form max-md:p-6', className)}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex min-w-[260px] flex-1 flex-col gap-2">
          <h2 className="m-0 font-sans text-[28px] font-bold leading-[1.15] text-pine [text-wrap:balance]">{title}</h2>
          <p className="m-0 font-sans text-body text-ink-body">{body}</p>
        </div>
        <Button {...(cta.as ? { as: cta.as } : {})} href={cta.href} onClick={cta.onClick}>{cta.label}</Button>
      </div>
    </section>
  )
}
