/**
 * components/smart-finds/PersonaBadge.tsx
 *
 * The audience of a kit, next to its "KIT NN" eyebrow: a plain sage tag (design foundation, no per-persona colours).
 *
 * Pure render: safe in Server Components.
 */

import type { Persona } from '../../lib/smart-finds'
import { Tag } from '../design'

const LABEL: Record<Persona, string> = {
  familias: 'Familias',
  parejas:  'Escapadas',
  fan:      'Fan',
}

export default function PersonaBadge({ persona }: { persona: Persona }) {
  return <Tag className="!px-3 !py-1 !text-tiny uppercase tracking-[0.08em]">{LABEL[persona]}</Tag>
}
