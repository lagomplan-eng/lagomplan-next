import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "miami",
  locale: "es",
  hero: {
    title: "Miami en familia con jóvenes",
    subtitle: "Sol, agua y barrios con carácter para que nadie mire el celular.",
    eyebrow: "Guía curada · 6 días · Presupuesto alto",
    tags: ["Familia", "Adolescentes", "Playa", "Ciudad", "Lujo"],
    image: "/images/guides/miami.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "South Beach para aterrizar",
      items: [
        {
          time: "Tarde",
          title: "Check-in y primera alberca",
          description: "Nadie quiere hacer planes el día que llega.",
          tags: [],
        },
        {
          time: "18:00",
          title: "Caminata por Ocean Drive y el Art Deco District",
          description: "Los edificios pastel funcionan como telón para las fotos de los jóvenes.",
          tags: [],
        },
        {
          time: "Atardecer",
          title: "South Pointe Park, en la punta sur de Miami Beach",
          description: "Desde ahí se ven salir los cruceros.",
          tags: [],
        },
        {
          time: "Cena",
          title: "Lincoln Road, peatonal y con opciones para todos los gustos",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "Arte callejero y compras",
      items: [
        {
          time: "10:00",
          title: "Wynwood Walls temprano, antes del calor y de la gente",
          description: "",
          tags: [],
        },
        {
          time: "13:00",
          title: "Comida en Wynwood",
          description: "Las cafeterías y food halls del barrio resuelven a todos.",
          tags: [],
        },
        {
          time: "16:00",
          title: "Design District, con tiendas de diseño y arquitectura que vale la pena aunque no compren nada",
          description: "",
          tags: [],
        },
        {
          time: "Noche",
          title: "Cena en Brickell, entre rascacielos y terrazas",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Caimanes y café cubano",
      items: [
        {
          time: "9:00",
          title: "Airboat por los Everglades",
          description: "Viento, velocidad y caimanes a unos metros.",
          tags: [],
        },
        {
          time: "15:00",
          title: "Recorrido gastronómico por la Pequeña Habana: croquetas, cafecito, sándwich cubano",
          description: "",
          tags: [],
        },
        {
          time: "Después",
          title: "Domino Park y la Calle Ocho a pie",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "Rumbo a Key West",
      items: [
        {
          time: "Todo el día",
          title: "Excursión por la Overseas Highway, que cruza decenas de puentes sobre el mar hasta el punto más al sur de EU continental",
          description: "Es un día largo; vale la pena.",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Miami desde el agua",
      items: [
        {
          time: "11:00",
          title: "Crucero por la Bahía de Biscayne, con Star Island y las mansiones de Millionaire's Row",
          description: "",
          tags: [],
        },
        {
          time: "15:00",
          title: "Key Biscayne y el faro de Bill Baggs Cape Florida, con playa más tranquila que South Beach",
          description: "",
          tags: [],
        },
        {
          time: "Noche",
          title: "Cena de despedida frente al mar",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 6,
      title: "Últimas compras",
      items: [
        {
          time: "Mañana",
          title: "Brunch largo y Aventura Mall o Bal Harbour Shops para la última vuelta",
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
      id: 'fontainebleau-miami-beach',
      name: "Fontainebleau Miami Beach",
      type: "Resort · Mid Beach",
      priceTier: "$$$",
      description: "Booking.com: 7.2/10 (3,144 reseñas) · Precio de referencia: desde US$284 por noche. Seis albercas, ambiente animado y restaurantes para cada gusto.",
      tag: "Seis albercas y ambiente animado",
      affiliateUrl: "https://www.booking.com/hotel/us/fontainebleau-resort.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: '1-hotel-south-beach',
      name: "1 Hotel South Beach",
      type: "Hotel de playa · South Beach",
      priceTier: "$$$$",
      description: "5 estrellas. Cuatro albercas, una en la azotea solo para adultos, y club infantil; caminable a Lincoln Road.",
      tag: "Cuatro albercas, caminable a Lincoln Road",
      affiliateUrl: "https://www.booking.com/hotel/us/1-south-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'acqualina-resort-residences',
      name: "Acqualina Resort & Residences",
      type: "Resort · Sunny Isles",
      priceTier: "$$$$",
      description: "Booking.com: 8.9/10 · Precio de referencia: desde US$859 por noche. El más tranquilo de los tres, con club infantil y playa privada.",
      tag: "El más tranquilo, con playa privada",
      affiliateUrl: "https://www.booking.com/hotel/us/acqualina-resort-spa-on-the-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
  ],
  experiences: [
    {
      id: 'everglades-en-airboat-con-exhibicion-de-fauna-y-transporte',
      name: "Everglades en airboat con exhibición de fauna y transporte desde Miami",
      description: "Airboat por los Everglades. Viento, velocidad y caimanes a unos metros.",
      tags: ["5 horas"],
      category: 'naturaleza',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/everglades-half-day-tour-with-transport-from-miami-t301323/',
    },
    {
      id: 'recorrido-gastronomico-a-pie-por-la-pequena-habana',
      name: "Recorrido gastronómico a pie por la Pequeña Habana",
      description: "Recorrido gastronómico por la Pequeña Habana: croquetas, cafecito, sándwich cubano.",
      tags: ["2.5 horas"],
      category: 'comida',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/-little-havana-walking-food-tour-miami-t30006/',
    },
    {
      id: 'key-west-en-un-dia-con-recogida-en-hotel',
      name: "Key West en un día con recogida en hotel",
      description: "Excursión por la Overseas Highway, que cruza decenas de puentes sobre el mar hasta el punto más al sur de EU continental. Es un día largo; vale la pena.",
      tags: ["14 horas"],
      category: 'excursion',
      duration: 'completo',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/from-miami-key-west-day-trip-with-pickup-at-selected-hotels-t569410/',
    },
  ],
  tips: [
    "Coche o no: para Miami Beach, Wynwood y Brickell bastan Uber y caminar. Para Key Biscayne y las compras del último día conviene rentar uno.",
    "Key West: son unas 14 horas entre ida y vuelta. Sal desayunado y con snacks; la carretera es parte del plan.",
    "Wynwood: llega antes de las 11:00. Después hay filas y el sol pega fuerte en el asfalto.",
    "Presupuesto: los resorts cobran resort fee y estacionamiento por noche. Revisa el total antes de pagar.",
  ],
  funFact: "Miami es la única gran ciudad de Estados Unidos fundada por una mujer: Julia Tuttle convenció a Henry Flagler de llevar el tren hasta la bahía en 1896.",
  checklist: [
    "Traje de baño y sandalias",
    "Bloqueador SPF 50+ resistente al agua",
    "Lentes de sol y gorra",
    "Rompevientos ligero para el airboat y los restaurantes con aire acondicionado",
    "Tenis cómodos para Wynwood y la Calle Ocho",
    "Power bank",
    "Visa de EU vigente (viajeros mexicanos)",
    "Tarjeta de crédito para depósitos de hotel y renta de coche",
  ],
  transport: [
    {
      mode: "Vuelos",
      description: "Al Aeropuerto Internacional de Miami (MIA), con vuelos directos desde varias ciudades de México. Fort Lauderdale (FLL) es la alternativa, a unos 45 minutos.",
    },
    {
      mode: "Del aeropuerto al hotel",
      description: "Taxi o Uber a Miami Beach en 20 a 30 minutos sin tráfico.",
    },
    {
      mode: "Para moverte",
      description: "Uber dentro de la ciudad; coche rentado para Key Biscayne y Aventura.",
    },
  ],
}
