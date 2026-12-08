// app/guia/insider/page.tsx
//
// The Condesa neighborhood guide (same page as /guia/cdmx/condesa) with the Livin guide's Insider experiences and
// Insider's private transportation instead of the GetYourGuide cards. noindex. Visits are logged as slug "insider"
// (guide_visits, production only); Insider links carry utm_content=insider.

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getGuide } from '../../../content/guia'
import { buildHotelGuideProps, HOTEL_PARTNER_SLUG } from '../../../content/guia/hotel/resolve'
import { INSIDER_SLUG, withInsider } from '../../../content/guia/hotel/insider'
import GuiaClient from '../[partner]/GuiaClient'

export const metadata: Metadata = {
  title: 'Tu guía de Condesa · Your Condesa guide',
  description: 'Lagomplan · Guía de barrio · Neighborhood guide',
  robots: { index: false, follow: false },
}

export default function InsiderGuidePage() {
  const props = buildHotelGuideProps('condesa')
  const livin = getGuide(HOTEL_PARTNER_SLUG.condesa)
  if (!props || !livin) notFound()
  return (
    <GuiaClient
      partner={{ ...props.partner, slug: INSIDER_SLUG }}
      city={withInsider(props.city, livin.city)}
      hotel={{ ...props.hotel, insiderExperiences: true }}
      recordVisits={process.env.VERCEL_ENV === 'production'}
    />
  )
}
