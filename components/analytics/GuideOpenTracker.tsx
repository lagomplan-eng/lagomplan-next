'use client'

/**
 * Fires guide_open once per page load when a /guia/* page is opened with a valid ?ref=<code>.
 * Mounted in app/guia/layout.tsx. The ref is also what /admin/aperturas counts, server-side; this is the GA4 side.
 */

import { useEffect, useRef } from 'react'
import { events } from '../../lib/analytics/events'
import { isValidRef, REF_PARAM } from '../../lib/outreach/ref'

export default function GuideOpenTracker() {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    const ref = new URLSearchParams(window.location.search).get(REF_PARAM)
    if (!isValidRef(ref)) return
    sent.current = true
    events.guideOpen({ ref, guide: window.location.pathname.replace(/^\/guia\//, '').slice(0, 80) })
  }, [])
  return null
}
