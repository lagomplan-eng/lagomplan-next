import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "santa-fe",
  locale: "es",
  hero: {
    title: "Santa Fe, Nuevo México en pareja",
    subtitle: "Nieve en la mañana, agua caliente en la tarde y adobe al anochecer.",
    eyebrow: "Guía curada · 5 días · Presupuesto alto",
    tags: ["Pareja", "Esquí", "Bienestar", "Aguas termales", "Lujo"],
    image: "/images/guides/santa-fe.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "La Plaza y el ritmo lento",
      items: [
        {
          time: "Tarde",
          title: "Check-in y paseo por la Plaza",
          description: "Bajo el portal del Palacio de los Gobernadores, artesanos de los pueblos indígenas venden joyería de plata y turquesa.",
          tags: [],
        },
        {
          time: "Atardecer",
          title: "La Misión de San Miguel, considerada la iglesia más antigua de EU, a pasos del centro",
          description: "",
          tags: [],
        },
        {
          time: "Cena",
          title: "Cocina nuevomexicana",
          description: "Cuando pregunten “¿red or green?”, pidan “Christmas” y les traen los dos chiles.",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "Esquí y baño japonés",
      items: [
        {
          time: "8:30",
          title: "Subida a Ski Santa Fe, a unos 26 km del centro por Hyde Park Road",
          description: "La base está a 3,150 metros: suban despacio.",
          tags: [],
        },
        {
          time: "9:30 a 14:00",
          title: "Pistas",
          description: "Hay renta de equipo en la base y terreno para todos los niveles.",
          tags: [],
        },
        {
          time: "15:30",
          title: "De bajada, parada en Ten Thousand Waves, un spa inspirado en los onsen japoneses que queda en la misma carretera",
          description: "Tinas al aire libre con la nieve alrededor.",
          tags: [],
        },
        {
          time: "Noche",
          title: "Cena en Izanami, el restaurante del spa, con platos pequeños japoneses",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Arte en Canyon Road",
      items: [
        {
          time: "10:00",
          title: "Recorrido guiado por las galerías de Canyon Road, con conversaciones con artistas y galeristas",
          description: "",
          tags: [],
        },
        {
          time: "14:00",
          title: "Museo Georgia O'Keeffe, para entender por qué la pintora se quedó en este paisaje",
          description: "",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Spa en el hotel o siesta frente a la chimenea kiva",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "Globo y aguas minerales",
      items: [
        {
          time: "Amanecer",
          title: "Vuelo en globo sobre el desierto, con recogida en el hotel",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "Manejo de una hora al norte hacia Ojo Caliente, uno de los spas de aguas termales más antiguos del país",
          description: "Albercas de 27 a 40 °C y zonas donde solo se habla en voz baja.",
          tags: [],
        },
        {
          time: "Comida",
          title: "En el restaurante del resort, con ingredientes de su granja",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Brunch y salida",
      items: [
        {
          time: "Mañana",
          title: "Brunch largo y última vuelta por las tiendas de la Plaza",
          description: "",
          tags: [],
        },
        {
          time: "Opcional",
          title: "Meow Wolf, una instalación de arte inmersivo que parece una casa normal hasta que abres el refrigerador",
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
      id: 'the-inn-of-the-five-graces',
      name: "The Inn of the Five Graces",
      type: "Inn boutique · centro histórico",
      priceTier: "$$$$",
      description: "Booking.com: 9.3/10 · Precio de referencia: desde US$425 por noche. 24 habitaciones con chimenea kiva, antigüedades tibetanas y tinas profundas, a cinco minutos a pie de la Plaza.",
      tag: "Chimenea kiva y tinas profundas",
      affiliateUrl: "https://www.booking.com/hotel/us/the-inn-of-five-graces.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'four-seasons-resort-rancho-encantado',
      name: "Four Seasons Resort Rancho Encantado",
      type: "Resort de casitas · Tesuque",
      priceTier: "$$$$",
      description: "Booking.com: 8.9/10 (16 reseñas) · Precio de referencia: desde US$1,085 por noche. 65 casitas en las faldas de la Sierra Sangre de Cristo, con spa completo; a 15 minutos del centro.",
      tag: "Casitas en la sierra con spa completo",
      affiliateUrl: "https://www.booking.com/hotel/us/encantado-resort.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'la-posada-de-santa-fe-a-tribute-portfolio-resort-spa',
      name: "La Posada de Santa Fe, a Tribute Portfolio Resort & Spa",
      type: "Resort con spa · centro",
      priceTier: "$$$",
      description: "Booking.com: 8.2/10 (139 reseñas) · Precio de referencia: desde US$293 por noche. Spa, alberca y jardines a siete minutos a pie de la Plaza y cerca de Canyon Road.",
      tag: "Spa y jardines cerca de la Plaza",
      affiliateUrl: "https://www.booking.com/hotel/us/la-posada-de-santa-fe-resort-and-spa.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
  ],
  experiences: [
    {
      id: 'globo-aerostatico-al-amanecer-con-recogida',
      name: "Globo aerostático al amanecer con recogida",
      description: "Vuelo en globo sobre el desierto, con recogida en el hotel.",
      tags: ["4 horas"],
      category: 'aventura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-sunrise-hot-air-balloon-ride-with-pickup-t1274167/',
    },
    {
      id: 'recorrido-de-arte-e-historia-por-canyon-road',
      name: "Recorrido de arte e historia por Canyon Road",
      description: "Recorrido guiado por las galerías de Canyon Road, con conversaciones con artistas y galeristas.",
      tags: ["2 horas"],
      category: 'cultura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-canyon-road-art-history-walking-tour-t408232/',
    },
    {
      id: 'entrada-a-meow-wolf-house-of-eternal-return',
      name: "Entrada a Meow Wolf: House of Eternal Return",
      description: "Meow Wolf, una instalación de arte inmersivo que parece una casa normal hasta que abres el refrigerador.",
      tags: ["Medio día"],
      category: 'cultura',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-meow-wolf-the-house-of-eternal-return-ticket-t698141/',
    },
  ],
  experiencesDescription: "Ten Thousand Waves, Ojo Caliente y los pases de esquí (skisantafe.com) se reservan directo; no están en GetYourGuide.",
  tips: [
    "Altura: la ciudad está a unos 2,100 metros y la pista a más de 3,000. Tomen mucha agua y dejen el alcohol fuerte para la segunda noche.",
    "Tinas privadas: en Ten Thousand Waves se apartan con anticipación, sobre todo para el atardecer.",
    "Esquiadores con experiencia: Taos Ski Valley queda a unas dos horas y tiene pistas más técnicas. Vale la pena como segundo día de esquí si cambian el día de arte.",
    "Coche: imprescindible. Pidan uno con tracción en las cuatro ruedas para subir a la montaña.",
  ],
  funFact: "Santa Fe, fundada en 1610, es la capital estatal más antigua de Estados Unidos. Es más vieja que la llegada del Mayflower a Plymouth.",
  checklist: [
    "Ropa térmica y chamarra para nieve",
    "Guantes, gorro y goggles (o rentarlos en la base)",
    "Traje de baño para las aguas termales",
    "Crema hidratante y bálsamo de labios: el aire es muy seco",
    "Bloqueador; el sol en la nieve quema más",
    "Botas cómodas para la ciudad",
    "Visa de EU vigente (viajeros mexicanos)",
    "Licencia de manejo vigente",
  ],
  transport: [
    {
      mode: "Vuelos",
      description: "Al Aeropuerto Internacional de Albuquerque (ABQ), a una hora en coche de Santa Fe. El aeropuerto municipal de Santa Fe (SAF) recibe vuelos con conexión en ciudades de EU.",
    },
    {
      mode: "Del aeropuerto al hotel",
      description: "Coche rentado desde ABQ; también existe el tren Rail Runner entre Albuquerque y Santa Fe.",
    },
    {
      mode: "Para moverte",
      description: "Coche propio. El centro se camina; la montaña y Ojo Caliente no.",
    },
  ],
}
