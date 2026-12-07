import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "panama",
  locale: "es",
  hero: {
    title: "Panamá + San Blas en pareja",
    subtitle: "Ceviche en el Casco, una noche en una isla guna y el canal de fondo.",
    eyebrow: "Guía curada · 5 días · Presupuesto medio",
    tags: ["Pareja", "Gastronomía", "Playa", "Cultura"],
    image: "/images/guides/panama.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "Casco Viejo a pie",
      items: [
        {
          time: "Tarde",
          title: "Check-in en el Casco Viejo y vuelta por la Plaza de la Independencia y la Catedral",
          description: "",
          tags: [],
        },
        {
          time: "Atardecer",
          title: "Paseo Esteban Huertas, con la bahía y los rascacielos de frente",
          description: "",
          tags: [],
        },
        {
          time: "Cena",
          title: "Humo, la barbacoa panameña de Mario Castrellón en el mismo barrio",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "El canal y la mesa",
      items: [
        {
          time: "9:00",
          title: "Esclusas de Miraflores",
          description: "Ver subir un barco de carga a pocos metros explica el canal mejor que cualquier museo.",
          tags: [],
        },
        {
          time: "15:00",
          title: "Recorrido gastronómico con un local por los platos de todos los días: hojaldras, carimáñolas, sancocho",
          description: "",
          tags: [],
        },
        {
          time: "Cena",
          title: "Maito, sobre la Calle 50",
          description: "El menú degustación de Castrellón mezcla cocina afroantillana, indígena, criolla y asiática. Reserven.",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Rumbo a Guna Yala",
      items: [
        {
          time: "5:00",
          title: "Salida desde la ciudad con el traslado opcional del tour, que se agrega al reservar",
          description: "Son unas 2.5 horas por carretera de montaña hasta el puerto y después lancha.",
          tags: [],
        },
        {
          time: "Mediodía",
          title: "Llegada a la isla, comida de pescado y la tarde para nadar",
          description: "",
          tags: [],
        },
        {
          time: "Noche",
          title: "Cabaña frente al mar, sin ruido de ciudad y con las estrellas a la vista",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "Islas y piscinas naturales",
      items: [
        {
          time: "Mañana",
          title: "Recorrido en lancha por los cayos y una piscina natural de agua turquesa a la altura de la rodilla",
          description: "",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Regreso a la ciudad",
          description: "",
          tags: [],
        },
        {
          time: "Cena",
          title: "Algo ligero en el Casco; el día fue largo",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Panamá Viejo y ceviche",
      items: [
        {
          time: "9:00",
          title: "Ruinas de Panamá Viejo, la primera ciudad europea en la costa del Pacífico de América",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "Ceviche en el Mercado de Mariscos, junto a la Cinta Costera",
          description: "",
          tags: [],
        },
        {
          time: "Tarde",
          title: "Un café geisha para el camino y traslado al aeropuerto",
          description: "",
          tags: [],
        },
      ],
    },
  ],
  hotels: [
    {
      id: 'las-clementinas',
      name: "Las Clementinas",
      type: "Boutique · Casco Viejo",
      priceTier: "$$",
      description: "Booking.com: 9/10 (575 reseñas) · Precio de referencia: desde US$122 por noche. Pocas habitaciones en un edificio restaurado, con terraza y jardín; recomendado por la Guía Michelin.",
      tag: "Edificio restaurado con terraza y jardín",
      affiliateUrl: "https://www.booking.com/hotel/pa/las-clementinas.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'central-hotel-panama-casco-viejo',
      name: "Central Hotel Panama Casco Viejo",
      type: "Hotel histórico · Casco Viejo",
      priceTier: "$$$",
      description: "Booking.com: 8.4/10 (1,886 reseñas) · Precio de referencia: desde US$207 por noche. Alberca al aire libre, spa y bar en la azotea, a pasos del Palacio Presidencial.",
      tag: "Spa y bar en la azotea",
      affiliateUrl: "https://www.booking.com/hotel/pa/central-panama.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'american-trade-hotel',
      name: "American Trade Hotel",
      type: "Hotel de diseño · Casco Viejo",
      priceTier: "$$$",
      description: "Booking.com: 8.7/10 (567 reseñas) · Precio de referencia: desde US$260 por noche. Edificio neoclásico frente a la Plaza Herrera, con alberca y club de jazz.",
      tag: "Edificio neoclásico con club de jazz",
      affiliateUrl: "https://www.booking.com/hotel/pa/american-trade.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
  ],
  hotelsDescription: "La noche en San Blas va incluida en el tour de Yani Island; dejen la maleta grande en el hotel de la ciudad.",
  experiences: [
    {
      id: 'san-blas-noche-en-yani-island-con-cuarto-privado-y-tour-en',
      name: "San Blas: noche en Yani Island con cuarto privado y tour en lancha",
      description: "Llegada a la isla, comida de pescado y la tarde para nadar. Recorrido en lancha por los cayos y una piscina natural de agua turquesa a la altura de la rodilla.",
      tags: ["2 días"],
      category: 'excursion',
      duration: 'completo',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/from-san-blas-islands-and-lemon-keys-boat-tour-overnight-t492733/',
    },
    {
      id: 'recorrido-gastronomico-tradicional-con-un-local',
      name: "Recorrido gastronómico tradicional con un local",
      description: "Recorrido gastronómico con un local por los platos de todos los días: hojaldras, carimáñolas, sancocho.",
      tags: ["3 horas"],
      category: 'comida',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/panama-city-traditional-food-crawl-with-a-local-t1393844/',
    },
    {
      id: 'ciudad-de-panama-y-esclusas-de-miraflores',
      name: "Ciudad de Panamá y esclusas de Miraflores",
      description: "Esclusas de Miraflores. Ver subir un barco de carga a pocos metros explica el canal mejor que cualquier museo.",
      tags: ["5 horas"],
      category: 'cultura',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/panama-panama-city-sightseeing-tour-panama-canal-miraflores-locks-t990179/',
    },
  ],
  tips: [
    "San Blas es rústico: cabañas sencillas, luz limitada y baños compartidos en muchas islas. Ese es el encanto; vayan con esa expectativa.",
    "Tasa de entrada: Guna Yala es una comarca autónoma y cobra entrada. El tour de Yani Island no la incluye: lleven efectivo en dólares para la entrada y las bebidas.",
    "La carretera: tiene muchas curvas. Si se marean, tomen algo antes de salir.",
    "Pasaporte: llévenlo a San Blas; hay retenes en el camino.",
  ],
  funFact: "Las molas, paneles textiles que cosen las mujeres guna con capas de tela recortada, son uno de los símbolos de Panamá. Cada una tarda semanas en terminarse; cómprenlas directo a quien las hizo.",
  checklist: [
    "Ropa ligera de lino o algodón",
    "Traje de baño y pareo",
    "Mochila chica para la noche en San Blas",
    "Bloqueador biodegradable",
    "Repelente",
    "Lámpara de mano o frontal",
    "Dólares en efectivo, en billetes chicos",
    "Pasaporte vigente",
  ],
  transport: [
    {
      mode: "Vuelos",
      description: "Al Aeropuerto Internacional de Tocumen (PTY), centro de operaciones de Copa, con vuelos directos desde varias ciudades de México y EU.",
    },
    {
      mode: "Del aeropuerto al hotel",
      description: "De 25 minutos a una hora y 20 minutos al Casco Viejo, según el tráfico.",
    },
    {
      mode: "Para moverte",
      description: "Uber dentro de la ciudad; a San Blas, con el transporte del tour.",
    },
  ],
}
