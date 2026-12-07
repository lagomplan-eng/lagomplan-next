/**
 * middleware.ts
 *
 * localePrefix: 'always' — both locales have explicit prefixes.
 *   /es/planificador  → app/[locale]/planner/page.tsx  (ES)
 *   /en/planner       → app/[locale]/planner/page.tsx  (EN)
 *
 * Old URLs (/guias/slug, /trip-generator) are 301-redirected here
 * so any existing links / Webflow crawls remain valid.
 */

import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { locales, defaultLocale, pathnames } from './i18n'
import { getGuideRedirectSlug } from './lib/guide-slugs'
import { hasFilterParams } from './lib/experiences/filters'
import { HOTEL_FILTER_PARAMS } from './lib/hotels-catalog'

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
  pathnames,
})

// Legacy URL redirects (Webflow → Next.js migration)
const LEGACY_REDIRECTS: Record<string, string> = {
  '/guias':           '/es/guias',
  '/hoteles':         '/es/hoteles',
  '/trip-generator':  '/es/planificador',
  '/nosotros':        '/es/nosotras',
  '/nosotras':        '/es/nosotras',
  '/contacto':        '/es/contacto',
  '/para-hoteles':    '/es/para-hoteles',
  '/para-operadores': '/es/para-operadores',
  '/mis-viajes':      '/es/mis-viajes',
  '/iniciar-sesion':  '/es/login',
  '/crear-cuenta':    '/es/crear-cuenta',
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Co-branded guest guide (/guia/[partner]) is locale-agnostic — one URL with
  // an in-page ES/EN toggle, no /es|/en prefix. Bypass next-intl so
  // /guia/lupito is served as-is instead of redirected to /es/guia/lupito.
  // Note: this is the singular /guia; the plural /guias legacy redirect below
  // is unaffected.
  // Sales demos (/demo/[prospect]) are the same locale-agnostic guide.
  if (
    pathname === '/guia' || pathname.startsWith('/guia/') ||
    pathname === '/demo' || pathname.startsWith('/demo/') ||
    // Hotel QR links (/g/{code}, /g/{code}/tarjeta) are printed on paper and must never be rewritten; /admin is
    // locale-agnostic and internal.
    pathname.startsWith('/g/') ||
    pathname === '/admin' || pathname.startsWith('/admin/')
  ) {
    return NextResponse.next()
  }

  // Design style guide (/dev/design): locale-agnostic, own root layout, never indexed.
  if (pathname === '/dev' || pathname.startsWith('/dev/')) {
    const res = NextResponse.next()
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }

  // Lead-magnet landings — Spanish-only, locale-agnostic (own root layout).
  if (pathname === '/checklist-viajar-con-bebe' || pathname === '/puente-noviembre') {
    return NextResponse.next()
  }

  // Guide alias URLs → 301 to the short, canonical, per-locale slug
  // (/es/guias/oaxaca-guia-esencial → /es/guias/oaxaca, /en/guides/roma →
  // /en/guides/rome). True 301 here rather than next.config's `permanent`
  // (which emits 308). Query string (utm_*) is preserved.
  const guideMatch = pathname.match(/^\/(es|en)\/(guias|guides)\/([^/]+)\/?$/)
  if (guideMatch) {
    const [, locale, segment, slug] = guideMatch
    const expectedSegment = locale === 'es' ? 'guias' : 'guides'
    const target = segment === expectedSegment ? getGuideRedirectSlug(locale, slug) : null
    if (target) {
      const url = req.nextUrl.clone()
      url.pathname = `/${locale}/${segment}/${target}`
      return NextResponse.redirect(url, { status: 301 })
    }
  }

  // 301 legacy redirects — check exact match first, then prefix match for slugs
  if (LEGACY_REDIRECTS[pathname]) {
    return NextResponse.redirect(
      new URL(LEGACY_REDIRECTS[pathname], req.url),
      { status: 301 },
    )
  }

  // Legacy slug pages: /guias/some-slug → /es/guias/some-slug
  if (pathname.startsWith('/guias/')) {
    return NextResponse.redirect(
      new URL(pathname.replace('/guias/', '/es/guias/'), req.url),
      { status: 301 },
    )
  }

  // Hand off to next-intl
  const response = intlMiddleware(req)

  // Experiencias hub: a filtered URL (?region=, ?destino=, ?para=, ?tipo=, ?duracion=) is a
  // view of the same page, not a new one. Its canonical already points at the unfiltered
  // page; the header keeps it out of the index for crawlers that don't run JavaScript.
  if (/^\/(es|en)\/(experiencias|experiences)\/?$/.test(pathname) && hasFilterParams(req.nextUrl.searchParams)) {
    response.headers.set('X-Robots-Tag', 'noindex, follow')
  }
  // Hoteles: a filtered view (?destino= ?precio= ?viajero=) is not a page of its own.
  if (/^\/(es|en)\/(hoteles|hotels)\/?$/.test(pathname) && HOTEL_FILTER_PARAMS.some(k => req.nextUrl.searchParams.has(k))) {
    response.headers.set('X-Robots-Tag', 'noindex, follow')
  }
  return response
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|pdf)).*)',
  ],
}
