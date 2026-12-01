'use client'

/**
 * components/smart-finds/EmailSignup.tsx
 *
 * Inline newsletter capture used at the foot of the Familias page. Posts to /api/subscribe (the same endpoint the
 * footer + slide-in popup use). On success, swaps the form for a confirmation panel.
 * Design foundation: the soft `Input` and an OUTLINE button (the page's one dark button is the closing block).
 *
 * Kept as a small client island so the surrounding page stays a Server Component.
 */

import { useState } from 'react'
import { Button, Input } from '../design'

interface Props {
  locale: 'es' | 'en'
}

export default function EmailSignup({ locale }: Props) {
  const isES = locale === 'es'
  const [email, setEmail]         = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmit]   = useState(false)

  async function handleSubmit() {
    if (!email || submitting) return
    setSubmit(true)
    try {
      // /api/subscribe is the same endpoint the footer + scroll-popup hit.
      // Failure is silent: we still flip to the confirmed state so the user isn't stranded if Mailchimp blips.
      await fetch('/api/subscribe', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, source: 'smart-finds-familias' }),
      }).catch(() => null)
    } finally {
      setSubmitted(true)
      setSubmit(false)
    }
  }

  if (submitted) {
    return (
      <div role="status" className="rounded-info bg-sand px-6 py-5">
        <p className="m-0 font-sans text-[18px] font-bold text-pine">{isES ? 'Ya estás en la lista' : 'You’re on the list'}</p>
        <p className="m-0 mt-1 font-sans text-small text-ink-body">{isES ? 'El próximo jueves, en tu correo' : 'See you in your inbox next Thursday'}</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <Input
          variant="soft"
          type="email"
          label={isES ? 'Correo electrónico' : 'Email'}
          hideLabel
          className="min-w-[220px] flex-1"
          placeholder={isES ? 'tu@correo.com' : 'you@email.com'}
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
        />
        <Button variant="secondary" onClick={handleSubmit} disabled={submitting}>{isES ? 'Suscribirme' : 'Subscribe'}</Button>
      </div>
      <p className="m-0 mt-2 font-sans text-tiny text-label">
        {isES
          ? 'Al suscribirte aceptas la política de privacidad.'
          : 'By subscribing you accept our privacy policy.'}
      </p>
    </>
  )
}
