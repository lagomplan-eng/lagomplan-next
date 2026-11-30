'use client'
/**
 * components/hotels/PlannerBridgeCTA.tsx
 *
 * The closing block of /hoteles (docs/design/page-rules.md): white card, H2, one sentence, one dark button to the
 * planner. (The "Cómo funciona" steps panel of the old bridge card is gone: one block, one action.)
 */

import { ClosingBlock } from '../design'

interface Props {
  locale: 'es' | 'en'
}

export default function PlannerBridgeCTA({ locale }: Props) {
  const isES = locale === 'es'
  return (
    <section className="pb-[72px] pt-14">
      <div className="page-inner">
        <ClosingBlock
          title={isES ? 'Convierte una guía en un plan real' : 'Turn a guide into a real plan'}
          body={isES
            ? 'Cuando un destino ya suena bien, LagomPlan te ayuda a convertirlo en hospedaje, experiencias y un itinerario limpio.'
            : 'Once a destination feels right, LagomPlan helps you move naturally into stays, experiences, and a cleaner itinerary.'}
          cta={{ label: `${isES ? 'Planear con IA' : 'Plan with AI'} →`, href: isES ? '/es/planificador' : '/en/planner' }}
        />
      </div>
    </section>
  )
}
