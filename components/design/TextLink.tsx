/**
 * components/design/TextLink.tsx
 *
 * The card action (docs/design/page-rules.md): a bold pine text link, "Ver disponibilidad ↗".
 * Never a filled button. Pass `arrow="↗"` for an outbound link, "→" for an internal one. The arrow is decorative;
 * give the link an `aria-label` that starts with the visible text when the text alone is not descriptive.
 */
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> {
  href: string
  arrow?: '↗' | '→'
  className?: string
  children: ReactNode
}

export default function TextLink({ arrow, className, children, ...rest }: Props) {
  return (
    <a
      {...rest}
      className={cx(
        'inline-flex min-h-[32px] items-center gap-1 font-sans text-small font-bold text-pine no-underline underline-offset-4 hover:underline',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fjord',
        className,
      )}
    >
      {children}{arrow && <span aria-hidden="true">{arrow}</span>}
    </a>
  )
}
