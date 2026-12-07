/**
 * app/[locale]/for-operators/page.tsx
 * Route ES: /es/para-operadores   Route EN: /en/for-operators
 * An ALIAS of the partner sign-up page (same component, same form) with "operator" preselected.
 */
import type { Metadata } from 'next'
import type { Locale } from '../../../i18n'
import PartnerSignupPage, { partnerSignupMetadata } from '../../../components/hotels/PartnerSignupPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  return partnerSignupMetadata((await params).locale)
}

export default async function ForOperatorsPage({ params, searchParams }: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { locale } = await params
  return <PartnerSignupPage locale={locale} searchParams={await searchParams} alias />
}
