// content/guia/hotel/insider.ts
//
// /guia/insider: the Condesa neighborhood guide (hotel edition, Lagomplan branding) with the Livin guide's Insider
// experiences instead of the GetYourGuide cards, Insider's link back on the "Transportation" card, and one more
// banner: Insider's private transportation (services from https://theinsidermexico.com, Dec 2026; no prices).

import type { City, CityCopy, Experience, Lang } from '../types'

export const INSIDER_SLUG = 'insider'

const TRANSPORT: Record<Lang, Experience> = {
  es: {
    id: 'exp-transport',
    title: 'Transporte privado',
    teaser: 'Traslados al aeropuerto, medio día o día completo, en servicio Standard o Premium.',
    description: [
      'Transporte privado pensado para la comodidad y la discreción, en Suburban (hasta 6 pasajeros) o Hiace (hasta 11).',
      'Traslado al aeropuerto, medio día (6 h) o día completo (12 h), en servicio Standard o Premium. También se puede sumar a cualquier experiencia.',
    ],
    howToBookLinkText: 'Escríbenos por WhatsApp',
    howToBookLinkHref: 'https://wa.me/525539149062?text=%C2%A1Hola!%20Me%20interesa%20reservar%20transporte%20privado%20con%20Insider%20en%20la%20Ciudad%20de%20M%C3%A9xico.',
    howToBook: ' con tu fecha, número de pasajeros, hotel y el servicio que te interesa. Confirmaremos disponibilidad y nos encargaremos de todo.',
    minBookingTime: 'Te lo confirmamos al escribirnos.',
  },
  en: {
    id: 'exp-transport',
    title: 'Private Transportation',
    teaser: 'Airport transfers, half days or full days, in Standard or Premium service.',
    description: [
      'Private transportation designed for comfort and discretion, in a Suburban (up to 6 passengers) or a Hiace (up to 11).',
      'Airport transfer, half day (6 hrs) or full day (12 hrs), in Standard or Premium service. It can also be added to any experience.',
    ],
    howToBookLinkText: 'Contact us via WhatsApp',
    howToBookLinkHref: "https://wa.me/525539149062?text=Hello!%20I'm%20interested%20in%20booking%20private%20transportation%20with%20Insider%20in%20Mexico%20City.",
    howToBook: ' with your date, number of passengers, hotel and the service you need. We\'ll confirm availability and take care of everything.',
    minBookingTime: "We'll confirm once you reach out.",
  },
}

function withInsiderCopy(hotelCopy: CityCopy, livinCopy: CityCopy, lang: Lang): CityCopy {
  const ownPlan = livinCopy.experiences.filter((e) => e.id === 'exp-own-plan')
  const cards = livinCopy.experiences.filter((e) => e.id !== 'exp-own-plan')
  const livinCar = livinCopy.arrivalItems.find((i) => i.icon === 'car')
  return {
    ...hotelCopy,
    experiences: [...cards, TRANSPORT[lang], ...ownPlan],
    expPartnerNote: livinCopy.expPartnerNote,
    expBookCta: livinCopy.expBookCta,
    arrivalItems: hotelCopy.arrivalItems.map((i) => (i.icon === 'car' && livinCar ? { ...i, body: livinCar.body, link: livinCar.link } : i)),
  }
}

/** The hotel-edition city with the Livin guide's Insider experiences, the Insider transport link and the transport banner. */
export function withInsider(hotelCity: City, livinCity: City): City {
  return {
    ...hotelCity,
    copy: {
      es: withInsiderCopy(hotelCity.copy.es, livinCity.copy.es, 'es'),
      en: withInsiderCopy(hotelCity.copy.en, livinCity.copy.en, 'en'),
    },
  }
}
