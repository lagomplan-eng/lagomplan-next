/**
 * The one partner sign-up page, shared by /es/para-hoteles (en: /en/for-hotels) and its alias
 * /es/para-operadores (en: /en/for-operators). One component, one form; the alias only changes which type is preselected.
 * Server component: the type and the outreach code are decided here from the address, so the first paint is already right.
 */
import type { Metadata } from 'next'
import { buildAlternates, buildOpenGraph } from '../../lib/seo'
import { isValidRef } from '../../lib/outreach/ref'
import type { Locale } from '../../i18n'
import HotelSignupForm from '../forms/HotelSignupForm'

const copy = {
  es: {
    title: 'Guía de barrio para tus huéspedes',
    description: 'Una guía de tu zona con lugares verificados, con un enlace para tu mensaje de llegada y una tarjeta con QR opcional. Sin costo, sin app para el huésped.',
    label: 'Para hoteles y operadores',
    h1: 'Una guía de tu barrio, lista para tus huéspedes.',
    lede: 'Para hoteles y para quienes rentan departamentos o casas en Condesa, Roma Norte o Polanco. Revisamos tu solicitud y te enviamos tu guía: un enlace para pegar en tu mensaje de llegada y una tarjeta con QR para imprimir. Tus huéspedes ven dónde comer, qué hacer y cómo moverse, en español o inglés.',
    ledeOperator: 'Para quienes rentan departamentos o casas en Condesa, Roma Norte o Polanco, y también para hoteles. Revisamos tu solicitud y te enviamos tu enlace para pegar en tu mensaje de llegada; la tarjeta con QR es opcional. Tus huéspedes ven dónde comer, qué hacer y cómo moverse, en español o inglés.',
  },
  en: {
    title: 'Neighborhood guide for your guests',
    description: 'A guide to your area with verified places, with a link for your arrival message and an optional QR card. Free, and guests need no app.',
    label: 'For hotels and operators',
    h1: 'A guide to your neighborhood, ready for your guests.',
    lede: 'For hotels and for anyone renting apartments or houses in Condesa, Roma Norte or Polanco. We review your request and send you your guide: a link to paste into your arrival message and a printable card with a QR. Guests see where to eat, what to do and how to get around, in Spanish or English.',
    ledeOperator: 'For anyone renting apartments or houses in Condesa, Roma Norte or Polanco, and for hotels too. We review your request and send you your link to paste into your arrival message; the QR card is optional. Guests see where to eat, what to do and how to get around, in Spanish or English.',
  },
}

export function partnerSignupMetadata(locale: Locale): Metadata {
  const t = copy[locale === 'es' ? 'es' : 'en']
  // The alias shares the canonical of the main page, so search engines see one page.
  const alternates = buildAlternates(locale, 'forHotels')
  return { title: t.title, description: t.description, alternates, openGraph: buildOpenGraph(locale, { url: alternates.canonical as string }) }
}

type SP = Record<string, string | string[] | undefined>
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default function PartnerSignupPage({ locale, searchParams, alias = false }: { locale: Locale; searchParams: SP; alias?: boolean }) {
  const l = locale === 'es' ? 'es' : 'en'
  const t = copy[l]
  const tipo = (first(searchParams.tipo) ?? '').toLowerCase()
  const operator = alias || tipo === 'operador' || tipo === 'operator'
  const ref = first(searchParams.ref)
  return (
    <main className="pt-[100px] min-h-screen" style={{ background: '#F7F4EF' }}>
      <div className="max-w-[560px] mx-auto px-6 py-16 md:py-24">
        <span className="sec-label">{t.label}</span>
        <h1 className="font-sans text-[34px] md:text-[44px] font-bold text-[#0F3A33] leading-[1.1] tracking-[-1px] mb-4">{t.h1}</h1>
        <p className="font-sans text-[15px] text-[#3E5F58] leading-[1.75] mb-10">{operator ? t.ledeOperator : t.lede}</p>
        <HotelSignupForm locale={l} initialType={operator ? 'operator' : 'hotel'} refCode={isValidRef(ref) ? ref : null} />
      </div>
    </main>
  )
}
