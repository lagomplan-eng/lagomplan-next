import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "panama",
  locale: "en",
  hero: {
    title: "Panama + San Blas as a Couple",
    subtitle: "Ceviche in the Casco, a night on a Guna island and the canal in the background.",
    eyebrow: "Curated guide · 5 days · Medium budget",
    tags: ["Couple", "Gastronomy", "Beach", "Culture"],
    image: "/images/guides/panama.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "Casco Viejo on foot",
      items: [
        {
          time: "Afternoon",
          title: "Check-in in Casco Viejo and a stroll around Plaza de la Independencia and the Cathedral",
          description: "",
          tags: [],
        },
        {
          time: "Sunset",
          title: "Paseo Esteban Huertas, with the bay and the skyscrapers ahead",
          description: "",
          tags: [],
        },
        {
          time: "Dinner",
          title: "Humo, Mario Castrellón's Panamanian barbecue in the same neighborhood",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "The canal and the table",
      items: [
        {
          time: "9:00",
          title: "Miraflores Locks",
          description: "Watching a cargo ship rise a few meters away explains the canal better than any museum.",
          tags: [],
        },
        {
          time: "15:00",
          title: "Food tour with a local through everyday dishes: hojaldras, carimañolas, sancocho",
          description: "",
          tags: [],
        },
        {
          time: "Dinner",
          title: "Maito, on Calle 50",
          description: "Castrellón's tasting menu blends Afro-Caribbean, Indigenous, Creole and Asian cuisine. Book ahead.",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "On the way to Guna Yala",
      items: [
        {
          time: "5:00",
          title: "Departure from the city with the tour's optional transfer, added when you book",
          description: "It is about 2.5 hours by mountain road to the port, and then a boat.",
          tags: [],
        },
        {
          time: "Midday",
          title: "Arrival on the island, a fish lunch and the afternoon for swimming",
          description: "",
          tags: [],
        },
        {
          time: "Evening",
          title: "A seaside cabin, with no city noise and the stars in view",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "Islands and natural pools",
      items: [
        {
          time: "Morning",
          title: "Boat trip through the cays and a turquoise natural pool at knee height",
          description: "",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "Return to the city",
          description: "",
          tags: [],
        },
        {
          time: "Dinner",
          title: "Something light in the Casco; the day was long",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Panamá Viejo and ceviche",
      items: [
        {
          time: "9:00",
          title: "The ruins of Panamá Viejo, the first European city on the Pacific coast of the Americas",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "Ceviche at the Mercado de Mariscos, next to the Cinta Costera",
          description: "",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "A geisha coffee for the road and transfer to the airport",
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
      description: "Booking.com: 9/10 (575 reviews) · Reference price: from US$122 per night. Few rooms in a restored building, with a terrace and garden; recommended by the Michelin Guide.",
      tag: "Restored building with terrace and garden",
      affiliateUrl: "https://www.booking.com/hotel/pa/las-clementinas.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'central-hotel-panama-casco-viejo',
      name: "Central Hotel Panama Casco Viejo",
      type: "Historic hotel · Casco Viejo",
      priceTier: "$$$",
      description: "Booking.com: 8.4/10 (1,886 reviews) · Reference price: from US$207 per night. Outdoor pool, spa and rooftop bar, steps from the Presidential Palace.",
      tag: "Spa and rooftop bar",
      affiliateUrl: "https://www.booking.com/hotel/pa/central-panama.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'american-trade-hotel',
      name: "American Trade Hotel",
      type: "Design hotel · Casco Viejo",
      priceTier: "$$$",
      description: "Booking.com: 8.7/10 (567 reviews) · Reference price: from US$260 per night. Neoclassical building facing Plaza Herrera, with a pool and a jazz club.",
      tag: "Neoclassical building with a jazz club",
      affiliateUrl: "https://www.booking.com/hotel/pa/american-trade.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
  ],
  hotelsDescription: "The night in San Blas is included in the Yani Island tour; leave the big suitcase at the city hotel.",
  experiences: [
    {
      id: 'san-blas-noche-en-yani-island-con-cuarto-privado-y-tour-en',
      name: "San Blas: night on Yani Island with a private room and boat tour",
      description: "Arrival on the island, a fish lunch and the afternoon for swimming. Boat trip through the cays and a turquoise natural pool at knee height.",
      tags: ["2 days"],
      category: 'excursion',
      duration: 'completo',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/from-san-blas-islands-and-lemon-keys-boat-tour-overnight-t492733/',
    },
    {
      id: 'recorrido-gastronomico-tradicional-con-un-local',
      name: "Traditional food tour with a local",
      description: "Food tour with a local through everyday dishes: hojaldras, carimañolas, sancocho.",
      tags: ["3 hours"],
      category: 'comida',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/panama-city-traditional-food-crawl-with-a-local-t1393844/',
    },
    {
      id: 'ciudad-de-panama-y-esclusas-de-miraflores',
      name: "Panama City and Miraflores Locks",
      description: "Miraflores Locks. Watching a cargo ship rise a few meters away explains the canal better than any museum.",
      tags: ["5 hours"],
      category: 'cultura',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/panama-city-l811/panama-panama-city-sightseeing-tour-panama-canal-miraflores-locks-t990179/',
    },
  ],
  tips: [
    "San Blas is rustic: simple cabins, limited electricity and shared bathrooms on many islands. That is the charm; go with that expectation.",
    "Entry fee: Guna Yala is an autonomous region and charges an entry fee. The Yani Island tour does not include it: bring cash in dollars for the fee and drinks.",
    "The road: it has many curves. If you get carsick, take something before you leave.",
    "Passport: take it to San Blas; there are checkpoints along the way.",
  ],
  funFact: "Molas, textile panels that Guna women sew from layers of cut fabric, are one of the symbols of Panama. Each one takes weeks to finish; buy them directly from whoever made them.",
  checklist: [
    "Light linen or cotton clothing",
    "Swimsuit and sarong",
    "Small backpack for the night in San Blas",
    "Biodegradable sunscreen",
    "Repellent",
    "Handheld flashlight or headlamp",
    "Cash in dollars, in small bills",
    "Valid passport",
  ],
  transport: [
    {
      mode: "Flights",
      description: "To Tocumen International Airport (PTY), Copa's hub, with direct flights from several cities in Mexico and the US.",
    },
    {
      mode: "From the airport to the hotel",
      description: "From 25 minutes to an hour and 20 minutes to Casco Viejo, depending on traffic.",
    },
    {
      mode: "Getting around",
      description: "Uber within the city; to San Blas, with the tour's transport.",
    },
  ],
}
