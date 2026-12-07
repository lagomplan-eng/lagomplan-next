/**
 * app/[locale]/for-hotels/page.tsx
 * Route ES: /es/para-hoteles   Route EN: /en/for-hotels
 * The one partner sign-up page (hotels and rental operators). ?tipo=operador preselects "operator"; ?ref=<code> is kept.
 * The page itself lives in components/hotels/PartnerSignupPage.tsx, shared with the alias /es/para-operadores.
 */
import type { Metadata } from 'next'
import type { Locale } from '../../../i18n'
import PartnerSignupPage, { partnerSignupMetadata } from '../../../components/hotels/PartnerSignupPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  return partnerSignupMetadata((await params).locale)
}

export default async function ForHotelsPage({ params, searchParams }: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { locale } = await params
  return <PartnerSignupPage locale={locale} searchParams={await searchParams} />
}
