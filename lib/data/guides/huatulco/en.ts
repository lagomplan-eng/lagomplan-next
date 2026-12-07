import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "huatulco",
  locale: "en",
  hero: {
    title: "Huatulco with Little Kids",
    subtitle: "Calm bays, long naps and an alebrije to take home.",
    eyebrow: "Curated guide · 4 days · Medium budget",
    tags: ["Family", "Little kids", "Beach", "Nature", "Relax"],
    image: "/images/guides/huatulco.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "Arrive without rushing",
      items: [
        {
          time: "Midday",
          title: "From the airport to the hotel in about 25 minutes",
          description: "Check-in and lunch at the hotel.",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "Kids' pool and sand at Tangolunda",
          description: "On the first day, you don't leave the hotel.",
          tags: [],
        },
        {
          time: "Sunset",
          title: "A walk on the beach before an early dinner",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "La Entrega and its reef",
      items: [
        {
          time: "9:00",
          title: "Playa La Entrega, a small bay of calm water where kids can see fish without going far from the shore",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "Back to the hotel before the sun is at its highest",
          description: "",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "Nap, pool and dinner at the hotel",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "The bays by private boat",
      items: [
        {
          time: "9:00",
          title: "Private boat trip through five bays",
          description: "Because it is private, you decide how long each stop lasts and when to head back.",
          tags: [],
        },
        {
          time: "Long stop",
          title: "Bahía Maguey, with palapas, seafood restaurants and calm water",
          description: "",
          tags: [],
        },
        {
          time: "With luck",
          title: "Dolphins and turtles along the way",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "La Crucecita and an alebrije",
      items: [
        {
          time: "10:00",
          title: "Workshop to paint an alebrije in La Crucecita",
          description: "It lasts about four hours with breaks, and each child takes theirs home.",
          tags: [],
        },
        {
          time: "14:00",
          title: "The zócalo and an ice cream in the shade before leaving",
          description: "",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "Transfer to the airport",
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
      type: "All-inclusive · Tangolunda",
      priceTier: "$$",
      description: "Booking.com: 8.8/10 (279 reviews). Beachfront, with a children's water park and a kids' club.",
      tag: "Water park on the beachfront",
      affiliateUrl: "https://www.booking.com/hotel/mx/barcelo-huatulco-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'dreams-huatulco-resort-spa',
      name: "Dreams Huatulco Resort & Spa",
      type: "All-inclusive · Tangolunda",
      priceTier: "$$$",
      description: "Booking.com: 8.0/10 · Reference price: from US$254 per night. Six pools, one for children, and a kids' club included.",
      tag: "Six pools and a kids' club",
      affiliateUrl: "https://www.booking.com/hotel/mx/dreams-huatulco-resort-spa.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'park-royal-beach-huatulco',
      name: "Park Royal Beach Huatulco",
      type: "All-inclusive · Tangolunda",
      priceTier: "$$",
      description: "Booking.com: 7.7/10 (474 reviews). The most affordable option: three children's pools and a shuttle to the beach.",
      tag: "Three kids' pools and a beach shuttle",
      affiliateUrl: "https://www.booking.com/hotel/mx/crown-pacific-huatulco.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
  ],
  experiences: [
    {
      id: 'lancha-privada-por-5-o-7-bahias',
      name: "Private boat trip to 5 or 7 bays",
      description: "Private boat trip through five bays. Because it is private, you decide how long each stop lasts and when to head back.",
      tags: ["7 hours"],
      category: 'excursion',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/huatulco-l781/from-la-crucecita-private-huatulco-7-or-5-bays-boat-trip-t388150/',
    },
    {
      id: 'miradores-y-snorkel-en-playa-la-entrega',
      name: "Viewpoints and snorkeling at Playa La Entrega",
      description: "Playa La Entrega, a small bay of calm water where kids can see fish without going far from the shore.",
      tags: ["3 hours"],
      category: 'naturaleza',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/huatulco-l781/viewpoints-and-snorkeling-at-playa-la-entrega-t1081820/',
    },
    {
      id: 'pinta-tu-alebrije',
      name: "Paint your alebrije",
      description: "Workshop to paint an alebrije in La Crucecita. It lasts about four hours with breaks, and each child takes theirs home.",
      tags: ["4 hours"],
      category: 'cultura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/la-crucecita-l166888/paint-your-alebrije-in-huatulco-t1178799/',
    },
  ],
  tips: [
    "Beach hours: before 12:00 and after 16:00. The rest of the day is for shade and naps.",
    "Bays for kids: La Entrega, Maguey and Santa Cruz have the calmest water. Avoid the beaches open to the surf.",
    "Life jackets: ask for child-size life jackets when you book the boat.",
    "Cash: in La Crucecita and at the bay palapas they don't always accept cards.",
  ],
  funFact: "Huatulco was the first destination in the world to earn EarthCheck Gold certification for sustainable tourism. A good part of its nine bays lies inside a national park.",
  checklist: [
    "Spare swimsuits for the kids",
    "UV-protection shirts and hats",
    "Biodegradable sunscreen SPF 50+",
    "Mosquito repellent",
    "Child-size mask and snorkel",
    "Water shoes for the rocks",
    "Basic first-aid kit and oral rehydration salts",
    "Cash in pesos",
  ],
  transport: [
    {
      mode: "Flights",
      description: "To Bahías de Huatulco International Airport (HUX), with direct flights from Mexico City.",
    },
    {
      mode: "From the airport to the hotel",
      description: "Shared or private transfer to Tangolunda in 20 to 25 minutes. Book it ahead so you don't wait with tired kids.",
    },
    {
      mode: "Getting around",
      description: "Taxis between Tangolunda, Santa Cruz and La Crucecita; there is no need to rent a car.",
    },
  ],
}
