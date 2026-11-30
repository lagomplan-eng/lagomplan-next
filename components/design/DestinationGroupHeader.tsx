/**
 * components/design/DestinationGroupHeader.tsx
 *
 * Header of a destination group in a catalog list (docs/design/page-rules.md): 72px illustration thumbnail,
 * eyebrow "<Region> · N items", H2 28 / 700, and a text link (its label carries the arrow: "Ver la guía →") on the right.
 */
import Image from 'next/image'
import { cx } from './cx'
import TextLink from './TextLink'

interface Props {
  title: string
  eyebrow: string
  image?: string
  link?: { label: string; href: string }
  className?: string
  /** Extra attributes for the wrapper (data-destination). */
  'data-destination'?: string
}

export default function DestinationGroupHeader({ title, eyebrow, image, link, className, ...rest }: Props) {
  return (
    <div {...rest} data-group-header className={cx('flex flex-wrap items-center gap-x-4 gap-y-2', className)}>
      {image && (
        <div className="relative size-[72px] flex-none overflow-hidden rounded-info bg-sand">
          <Image src={image} alt="" fill sizes="72px" className="object-cover" />
        </div>
      )}
      <div className="min-w-[160px] flex-1">
        <p className="m-0 mb-1 font-sans text-[12px] font-semibold uppercase leading-[1.55] tracking-[0.12em] text-sage-text">{eyebrow}</p>
        <h2 className="m-0 font-sans text-[28px] font-bold leading-[1.15] text-pine [text-wrap:balance] max-md:text-[24px]">{title}</h2>
      </div>
      {link && <TextLink href={link.href} className="flex-none whitespace-nowrap max-md:basis-full max-md:pl-[88px]">{link.label}</TextLink>}
    </div>
  )
}
