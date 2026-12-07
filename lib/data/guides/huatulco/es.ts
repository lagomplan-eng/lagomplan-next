import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "huatulco",
  locale: "es",
  hero: {
    title: "Huatulco con niños pequeños",
    subtitle: "Bahías mansas, siestas largas y un alebrije para llevar a casa.",
    eyebrow: "Guía curada · 4 días · Presupuesto medio",
    tags: ["Familia", "Niños pequeños", "Playa", "Naturaleza", "Relax"],
    image: "/images/guides/huatulco.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "Llegar sin prisa",
      items: [
        {
          time: "Mediodía",
          title: "Del aeropuerto al hotel en unos 25 minutos",
          description: "Check-in y comida en el hotel.",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Alberca infantil y arena en Tangolunda",
          description: "El primer día no se sale del hotel.",
          tags: [],
        },
        {
          time: "Atardecer",
          title: "Caminata por la playa antes de cenar temprano",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "La Entrega y su arrecife",
      items: [
        {
          time: "9:00",
          title: "Playa La Entrega, una bahía chica de agua tranquila donde los niños pueden ver peces sin alejarse de la orilla",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "De regreso al hotel antes de que el sol esté en lo más alto",
          description: "",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Siesta, alberca y cena en el hotel",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Las bahías en lancha privada",
      items: [
        {
          time: "9:00",
          title: "Recorrido en lancha privada por cinco bahías",
          description: "Al ser privada, ustedes deciden cuánto dura cada parada y cuándo volver.",
          tags: [],
        },
        {
          time: "Parada larga",
          title: "Bahía Maguey, con palapas, restaurantes de pescado y agua mansa",
          description: "",
          tags: [],
        },
        {
          time: "Si hay suerte",
          title: "Delfines y tortugas en el camino",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "La Crucecita y un alebrije",
      items: [
        {
          time: "10:00",
          title: "Taller para pintar un alebrije en La Crucecita",
          description: "Dura unas cuatro horas con pausas, y cada niño se lleva el suyo.",
          tags: [],
        },
        {
          time: "14:00",
          title: "Zócalo y una nieve en la sombra antes de salir",
          description: "",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Traslado al aeropuerto",
          description: "",
          tags: [],
        },
      ],
    },
  ],
  hotels: [
    {
      id: 'barcelo-huatulco',
      name: "Barceló Huatulco",
      type: "Todo incluido · Tangolunda",
      priceTier: "$$",
      description: "Booking.com: 8.8/10 (279 reseñas). Frente a la playa, con parque acuático infantil y club para niños.",
      tag: "Parque acuático frente a la playa",
      affiliateUrl: "https://www.booking.com/hotel/mx/barcelo-huatulco-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'dreams-huatulco-resort-spa',
      name: "Dreams Huatulco Resort & Spa",
      type: "Todo incluido · Tangolunda",
      priceTier: "$$$",
      description: "Booking.com: 8.0/10 · Precio de referencia: desde US$254 por noche. Seis albercas, una infantil, y club para niños incluido.",
      tag: "Seis albercas y club para niños",
      affiliateUrl: "https://www.booking.com/hotel/mx/dreams-huatulco-resort-spa.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'park-royal-beach-huatulco',
      name: "Park Royal Beach Huatulco",
      type: "Todo incluido · Tangolunda",
      priceTier: "$$",
      description: "Booking.com: 7.7/10 (474 reseñas). La opción más económica: tres albercas infantiles y shuttle a la playa.",
      tag: "Tres albercas infantiles y shuttle a la playa",
      affiliateUrl: "https://www.booking.com/hotel/mx/crown-pacific-huatulco.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
  ],
  experiences: [
    {
      id: 'lancha-privada-por-5-o-7-bahias',
      name: "Lancha privada por 5 o 7 bahías",
      description: "Recorrido en lancha privada por cinco bahías. Al ser privada, ustedes deciden cuánto dura cada parada y cuándo volver.",
      tags: ["7 horas"],
      category: 'excursion',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/huatulco-l781/from-la-crucecita-private-huatulco-7-or-5-bays-boat-trip-t388150/',
    },
    {
      id: 'miradores-y-snorkel-en-playa-la-entrega',
      name: "Miradores y snorkel en Playa La Entrega",
      description: "Playa La Entrega, una bahía chica de agua tranquila donde los niños pueden ver peces sin alejarse de la orilla.",
      tags: ["3 horas"],
      category: 'naturaleza',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/huatulco-l781/viewpoints-and-snorkeling-at-playa-la-entrega-t1081820/',
    },
    {
      id: 'pinta-tu-alebrije',
      name: "Pinta tu alebrije",
      description: "Taller para pintar un alebrije en La Crucecita. Dura unas cuatro horas con pausas, y cada niño se lleva el suyo.",
      tags: ["4 horas"],
      category: 'cultura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/la-crucecita-l166888/paint-your-alebrije-in-huatulco-t1178799/',
    },
  ],
  tips: [
    "Horario de playa: antes de las 12:00 y después de las 16:00. El resto del día es para la sombra y la siesta.",
    "Bahías para niños: La Entrega, Maguey y Santa Cruz tienen el agua más tranquila. Eviten las playas abiertas al oleaje.",
    "Chalecos: pidan chalecos salvavidas de talla infantil al reservar la lancha.",
    "Efectivo: en La Crucecita y en las palapas de las bahías no siempre aceptan tarjeta.",
  ],
  funFact: "Huatulco fue el primer destino del mundo en obtener la certificación EarthCheck Gold por turismo sustentable. Buena parte de sus nueve bahías está dentro de un parque nacional.",
  checklist: [
    "Trajes de baño de repuesto para los niños",
    "Playeras con filtro UV y sombreros",
    "Bloqueador biodegradable SPF 50+",
    "Repelente de mosquitos",
    "Visor y snorkel de talla infantil",
    "Zapatos de agua para las rocas",
    "Botiquín básico y suero oral",
    "Efectivo en pesos",
  ],
  transport: [
    {
      mode: "Vuelos",
      description: "Al Aeropuerto Internacional de Bahías de Huatulco (HUX), con vuelos directos desde la Ciudad de México.",
    },
    {
      mode: "Del aeropuerto al hotel",
      description: "Traslado compartido o privado a Tangolunda en 20 a 25 minutos. Resérvenlo antes para no esperar con niños cansados.",
    },
    {
      mode: "Para moverte",
      description: "Taxis entre Tangolunda, Santa Cruz y La Crucecita; no hace falta rentar coche.",
    },
  ],
}
