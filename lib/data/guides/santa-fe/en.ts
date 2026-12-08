import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "santa-fe",
  locale: "en",
  hero: {
    title: "Santa Fe, New Mexico as a Couple",
    subtitle: "Snow in the morning, hot water in the afternoon and adobe at nightfall.",
    eyebrow: "Curated guide · 5 days · High budget",
    tags: ["Couple", "Skiing", "Wellness", "Hot springs", "Luxury"],
    image: "/images/guides/santa-fe.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "The Plaza and the slow rhythm",
      items: [
        {
          time: "Afternoon",
          title: "Check-in and a stroll around the Plaza",
          description: "Under the portal of the Palace of the Governors, artisans from Indigenous pueblos sell silver and turquoise jewelry.",
          tags: [],
        },
        {
          time: "Sunset",
          title: "The San Miguel Mission, considered the oldest church in the US, steps from downtown",
          description: "",
          tags: [],
        },
        {
          time: "Dinner",
          title: "New Mexican cuisine",
          description: "When they ask “red or green?”, say “Christmas” and you get both chiles.",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "Skiing and a Japanese bath",
      items: [
        {
          time: "8:30",
          title: "Drive up to Ski Santa Fe, about 26 km from downtown on Hyde Park Road",
          description: "The base is at 3,150 meters: go up slowly.",
          tags: [],
        },
        {
          time: "9:30 to 14:00",
          title: "Slopes",
          description: "There is equipment rental at the base and terrain for all levels.",
          tags: [],
        },
        {
          time: "15:30",
          title: "On the way down, a stop at Ten Thousand Waves, a spa inspired by Japanese onsen on the same road",
          description: "Outdoor tubs with snow all around.",
          tags: [],
        },
        {
          time: "Evening",
          title: "Dinner at Izanami, the spa's restaurant, with small Japanese plates",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Art on Canyon Road",
      items: [
        {
          time: "10:00",
          title: "Guided walk through the galleries of Canyon Road, with conversations with artists and gallery owners",
          description: "",
          tags: [],
        },
        {
          time: "14:00",
          title: "Georgia O'Keeffe Museum, to understand why the painter stayed in this landscape",
          description: "",
          tags: [],
        },
        {
          time: "Afternoon",
          title: "Spa at the hotel or a nap by the kiva fireplace",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "Balloon and mineral waters",
      items: [
        {
          time: "Sunrise",
          title: "Hot air balloon flight over the desert, with hotel pickup",
          description: "",
          tags: [],
        },
        {
          time: "12:00",
          title: "One-hour drive north to Ojo Caliente, one of the oldest hot spring spas in the country",
          description: "Pools from 27 to 40 °C and areas where you only speak in a low voice.",
          tags: [],
        },
        {
          time: "Lunch",
          title: "At the resort's restaurant, with ingredients from its farm",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Brunch and departure",
      items: [
        {
          time: "Morning",
          title: "A long brunch and one last stroll through the shops of the Plaza",
          description: "",
          tags: [],
        },
        {
          time: "Optional",
          title: "Meow Wolf, an immersive art installation that looks like an ordinary house until you open the refrigerator",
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
      id: 'the-inn-of-the-five-graces',
      name: "The Inn of the Five Graces",
      type: "Boutique inn · historic center",
      priceTier: "$$$$",
      description: "Booking.com: 9.3/10 · Reference price: from US$425 per night. 24 rooms with kiva fireplaces, Tibetan antiques and deep tubs, a five-minute walk from the Plaza.",
      tag: "Kiva fireplace and deep tubs",
      affiliateUrl: "https://www.booking.com/hotel/us/the-inn-of-five-graces.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'four-seasons-resort-rancho-encantado',
      name: "Four Seasons Resort Rancho Encantado",
      type: "Casita resort · Tesuque",
      priceTier: "$$$$",
      description: "Booking.com: 8.9/10 (16 reviews) · Reference price: from US$1,085 per night. 65 casitas in the foothills of the Sangre de Cristo Mountains, with a full spa; 15 minutes from downtown.",
      tag: "Casitas in the mountains with a full spa",
      affiliateUrl: "https://www.booking.com/hotel/us/encantado-resort.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
    {
      id: 'la-posada-de-santa-fe-a-tribute-portfolio-resort-spa',
      name: "La Posada de Santa Fe, a Tribute Portfolio Resort & Spa",
      type: "Resort with spa · downtown",
      priceTier: "$$$",
      description: "Booking.com: 8.2/10 (139 reviews) · Reference price: from US$293 per night. Spa, pool and gardens, a seven-minute walk from the Plaza and close to Canyon Road.",
      tag: "Spa and gardens near the Plaza",
      affiliateUrl: "https://www.booking.com/hotel/us/la-posada-de-santa-fe-resort-and-spa.html?ref=lagomplan",
      archetypes: ["Parejas"],
    },
  ],
  experiences: [
    {
      id: 'globo-aerostatico-al-amanecer-con-recogida',
      name: "Sunrise hot air balloon ride with pickup",
      description: "Hot air balloon flight over the desert, with hotel pickup.",
      tags: ["4 hours"],
      category: 'aventura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-sunrise-hot-air-balloon-ride-with-pickup-t1274167/',
    },
    {
      id: 'recorrido-de-arte-e-historia-por-canyon-road',
      name: "Canyon Road art and history walking tour",
      description: "Guided walk through the galleries of Canyon Road, with conversations with artists and gallery owners.",
      tags: ["2 hours"],
      category: 'cultura',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-canyon-road-art-history-walking-tour-t408232/',
    },
    {
      id: 'entrada-a-meow-wolf-house-of-eternal-return',
      name: "Meow Wolf: House of Eternal Return ticket",
      description: "Meow Wolf, an immersive art installation that looks like an ordinary house until you open the refrigerator.",
      tags: ["Half day"],
      category: 'cultura',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/santa-fe-new-mexico-l32467/santa-fe-meow-wolf-the-house-of-eternal-return-ticket-t698141/',
    },
  ],
  experiencesDescription: "Ten Thousand Waves, Ojo Caliente and the ski passes (skisantafe.com) are booked direct; they are not on GetYourGuide.",
  tips: [
    "Altitude: the city is at about 2,100 meters and the slope above 3,000. Drink plenty of water and save the strong alcohol for the second night.",
    "Private tubs: at Ten Thousand Waves they are reserved in advance, especially for sunset.",
    "Experienced skiers: Taos Ski Valley is about two hours away and has more technical slopes. It is worth it as a second ski day if you swap the art day.",
    "Car: essential. Ask for one with four-wheel drive to go up the mountain.",
  ],
  funFact: "Santa Fe, founded in 1610, is the oldest state capital in the United States. It is older than the Mayflower's arrival at Plymouth.",
  checklist: [
    "Thermal clothing and a snow jacket",
    "Gloves, beanie and goggles (or rent them at the base)",
    "Swimsuit for the hot springs",
    "Moisturizer and lip balm: the air is very dry",
    "Sunscreen; the sun on snow burns more",
    "Comfortable boots for the city",
    "Valid US visa (Mexican travelers)",
    "Valid driver's license",
  ],
  transport: [
    {
      mode: "Flights",
      description: "To Albuquerque International Airport (ABQ), an hour by car from Santa Fe. Santa Fe's municipal airport (SAF) receives connecting flights from US cities.",
    },
    {
      mode: "From the airport to the hotel",
      description: "Rental car from ABQ; there is also the Rail Runner train between Albuquerque and Santa Fe.",
    },
    {
      mode: "Getting around",
      description: "Your own car. Downtown is walkable; the mountain and Ojo Caliente are not.",
    },
  ],
}
