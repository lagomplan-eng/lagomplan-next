import type { FlatGuide } from '../types'

export const guide: FlatGuide = {
  slug: "miami",
  locale: "en",
  hero: {
    title: "Miami with Family and Teens",
    subtitle: "Sun, water and neighborhoods with character so nobody looks at their phone.",
    eyebrow: "Curated guide · 6 days · High budget",
    tags: ["Family", "Teens", "Beach", "City", "Luxury"],
    image: "/images/guides/miami.jpg",
  },
  itinerary: [
    {
      day: 1,
      title: "South Beach to land",
      items: [
        {
          time: "Afternoon",
          title: "Check-in and first pool session",
          description: "Nobody wants to make plans on the day they arrive.",
          tags: [],
        },
        {
          time: "18:00",
          title: "A walk along Ocean Drive and the Art Deco District",
          description: "The pastel buildings work as a backdrop for the teens' photos.",
          tags: [],
        },
        {
          time: "Sunset",
          title: "South Pointe Park, at the southern tip of Miami Beach",
          description: "From there you can watch the cruise ships sail out.",
          tags: [],
        },
        {
          time: "Dinner",
          title: "Lincoln Road, pedestrian-only and with options for every taste",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 2,
      title: "Street art and shopping",
      items: [
        {
          time: "10:00",
          title: "Wynwood Walls early, before the heat and the crowds",
          description: "",
          tags: [],
        },
        {
          time: "13:00",
          title: "Lunch in Wynwood",
          description: "The neighborhood's cafés and food halls work for everyone.",
          tags: [],
        },
        {
          time: "16:00",
          title: "Design District, with design and architecture shops worth seeing even if you don't buy anything",
          description: "",
          tags: [],
        },
        {
          time: "Evening",
          title: "Dinner in Brickell, among skyscrapers and terraces",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 3,
      title: "Alligators and Cuban coffee",
      items: [
        {
          time: "9:00",
          title: "Airboat ride through the Everglades",
          description: "Wind, speed and alligators a few meters away.",
          tags: [],
        },
        {
          time: "15:00",
          title: "Food tour of Little Havana: croquetas, cafecito, Cuban sandwich",
          description: "",
          tags: [],
        },
        {
          time: "Afterwards",
          title: "Domino Park and Calle Ocho on foot",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 4,
      title: "On the way to Key West",
      items: [
        {
          time: "All day",
          title: "Excursion along the Overseas Highway, which crosses dozens of bridges over the sea to the southernmost point of the continental US",
          description: "It is a long day; it is worth it.",
          tags: [],
        },
      ],
    },
    {
      day: 5,
      title: "Miami from the water",
      items: [
        {
          time: "11:00",
          title: "Cruise on Biscayne Bay, with Star Island and the mansions of Millionaire's Row",
          description: "",
          tags: [],
        },
        {
          time: "15:00",
          title: "Key Biscayne and the Bill Baggs Cape Florida lighthouse, with a calmer beach than South Beach",
          description: "",
          tags: [],
        },
        {
          time: "Evening",
          title: "Farewell dinner by the sea",
          description: "",
          tags: [],
        },
      ],
    },
    {
      day: 6,
      title: "Last-minute shopping",
      items: [
        {
          time: "Morning",
          title: "Long brunch and Aventura Mall or Bal Harbour Shops for one last round",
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
      id: 'fontainebleau-miami-beach',
      name: "Fontainebleau Miami Beach",
      type: "Resort · Mid Beach",
      priceTier: "$$$",
      description: "Booking.com: 7.2/10 (3,144 reviews) · Reference price: from US$284 per night. Six pools, a lively atmosphere and restaurants for every taste.",
      tag: "Six pools and a lively atmosphere",
      affiliateUrl: "https://www.booking.com/hotel/us/fontainebleau-resort.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: '1-hotel-south-beach',
      name: "1 Hotel South Beach",
      type: "Beach hotel · South Beach",
      priceTier: "$$$$",
      description: "5 stars. Four pools, one of them an adults-only rooftop pool, and a kids' club; walkable to Lincoln Road.",
      tag: "Four pools, walkable to Lincoln Road",
      affiliateUrl: "https://www.booking.com/hotel/us/1-south-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
    {
      id: 'acqualina-resort-residences',
      name: "Acqualina Resort & Residences",
      type: "Resort · Sunny Isles",
      priceTier: "$$$$",
      description: "Booking.com: 8.9/10 · Reference price: from US$859 per night. The calmest of the three, with a kids' club and a private beach.",
      tag: "The calmest, with a private beach",
      affiliateUrl: "https://www.booking.com/hotel/us/acqualina-resort-spa-on-the-beach.html?ref=lagomplan",
      archetypes: ["Familias"],
    },
  ],
  experiences: [
    {
      id: 'everglades-en-airboat-con-exhibicion-de-fauna-y-transporte',
      name: "Everglades airboat ride with wildlife show and transport from Miami",
      description: "Airboat ride through the Everglades. Wind, speed and alligators a few meters away.",
      tags: ["5 hours"],
      category: 'naturaleza',
      duration: 'medio',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/everglades-half-day-tour-with-transport-from-miami-t301323/',
    },
    {
      id: 'recorrido-gastronomico-a-pie-por-la-pequena-habana',
      name: "Little Havana walking food tour",
      description: "Food tour of Little Havana: croquetas, cafecito, Cuban sandwich.",
      tags: ["2.5 hours"],
      category: 'comida',
      duration: 'corto',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/-little-havana-walking-food-tour-miami-t30006/',
    },
    {
      id: 'key-west-en-un-dia-con-recogida-en-hotel',
      name: "Key West in one day with hotel pickup",
      description: "Excursion along the Overseas Highway, which crosses dozens of bridges over the sea to the southernmost point of the continental US. It is a long day; it is worth it.",
      tags: ["14 hours"],
      category: 'excursion',
      duration: 'completo',
      affiliateUrl: 'https://www.getyourguide.com/miami-l176/from-miami-key-west-day-trip-with-pickup-at-selected-hotels-t569410/',
    },
  ],
  tips: [
    "Car or no car: for Miami Beach, Wynwood and Brickell, Uber and walking are enough. For Key Biscayne and the last day's shopping, it is worth renting one.",
    "Key West: it is about 14 hours round trip. Leave having had breakfast and with snacks; the road is part of the plan.",
    "Wynwood: arrive before 11:00. After that there are lines and the sun beats down on the asphalt.",
    "Budget: resorts charge a resort fee and parking per night. Check the total before paying.",
  ],
  funFact: "Miami is the only major US city founded by a woman: Julia Tuttle convinced Henry Flagler to bring the railroad to the bay in 1896.",
  checklist: [
    "Swimsuit and sandals",
    "Water-resistant SPF 50+ sunscreen",
    "Sunglasses and a cap",
    "Light windbreaker for the airboat and air-conditioned restaurants",
    "Comfortable sneakers for Wynwood and Calle Ocho",
    "Power bank",
    "Valid US visa (Mexican travelers)",
    "Credit card for hotel deposits and car rental",
  ],
  transport: [
    {
      mode: "Flights",
      description: "To Miami International Airport (MIA), with direct flights from several cities in Mexico. Fort Lauderdale (FLL) is the alternative, about 45 minutes away.",
    },
    {
      mode: "From the airport to the hotel",
      description: "Taxi or Uber to Miami Beach in 20 to 30 minutes without traffic.",
    },
    {
      mode: "Getting around",
      description: "Uber within the city; a rental car for Key Biscayne and Aventura.",
    },
  ],
}
