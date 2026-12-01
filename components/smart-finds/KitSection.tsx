/**
 * components/smart-finds/KitSection.tsx
 *
 * Routes a Kit to its rendering variant (FlatKit vs MochilaKit) and draws the shared header above it
 * (docs/design/page-rules.md): eyebrow "KIT NN" + the persona tag, H2 40/700, subtitle, scene paragraph, and the
 * optional "POR QUÉ NO INCLUIMOS" note. Everything in Manrope.
 *
 * Each section gets an `id` matching the kit's id so the pain-strip anchor links land at the section top.
 *
 * Server component: no interactivity of its own.
 */

import type { Kit, Product } from '../../lib/smart-finds'
import { Eyebrow, SectionTitle } from '../design'
import FlatKit from './FlatKit'
import MochilaKit from './MochilaKit'
import PersonaBadge from './PersonaBadge'

interface Props {
  kit:           Kit
  isLast:        boolean
  productsById?: Record<string, Product>
}

export default function KitSection({ kit, isLast, productsById }: Props) {
  return (
    <section id={kit.id} className={isLast ? 'scroll-mt-20' : 'mb-24 scroll-mt-20'}>
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Eyebrow size="lg" className="!mb-0">KIT {kit.num}</Eyebrow>
          <PersonaBadge persona={kit.persona} />
        </div>

        <SectionTitle>{kit.title}</SectionTitle>

        <p className="m-0 mt-2 font-sans text-body text-label">{kit.subtitle}</p>
        <p className={`m-0 mt-4 max-w-[640px] font-sans text-body text-ink-body ${kit.omit ? 'mb-4' : ''}`}>{kit.scene}</p>

        {kit.omit && (
          <div className="flex max-w-[600px] items-start gap-3 rounded-info bg-sand px-4 py-3">
            <span className="mt-px flex-none font-sans text-tiny font-semibold uppercase tracking-[0.08em] text-pine">Por qué no incluimos:</span>
            <span className="font-sans text-small text-ink-body">{kit.omit}</span>
          </div>
        )}
      </div>

      {kit.content.type === 'flat'    && <FlatKit    kit={kit} productsById={productsById} />}
      {kit.content.type === 'systems' && <MochilaKit kit={kit} productsById={productsById} />}
    </section>
  )
}
