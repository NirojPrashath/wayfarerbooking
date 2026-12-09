/**
 * The catalogue. Universal on purpose: cities on five continents, prices in USD
 * as the base currency, and copy that never assumes where the reader is from.
 *
 * Photography: ten generated images are reused across listings (one per stay,
 * three for experiences, one hero). A real catalogue would have 20–40 photos
 * per stay; the layout is built for that from the start — the gallery takes an
 * array and adapts to its length.
 */

export type City = {
  id: string
  name: string
  country: string
  region: 'Europe' | 'Asia' | 'Africa' | 'Americas' | 'Oceania'
  blurb: string
  stays: number
  experiences: number
  from: number // indicative nightly price in USD
  photo: string
  /** schematic map position, 0–100 */
  x: number
  y: number
}

export type AmenityId =
  | 'wifi' | 'kitchen' | 'pool' | 'ac' | 'parking' | 'washer' | 'workspace'
  | 'gym' | 'breakfast' | 'pets' | 'fireplace' | 'hottub' | 'view' | 'beach'

export type Stay = {
  id: string
  name: string
  cityId: string
  type: 'Apartment' | 'Loft' | 'Villa' | 'House' | 'Ryokan' | 'Cabin' | 'Riad' | 'Studio'
  /** USD per night */
  price: number
  cleaning: number
  rating: number
  reviews: number
  superhost: boolean
  instantBook: boolean
  freeCancellation: boolean
  guests: number
  bedrooms: number
  beds: number
  baths: number
  amenities: AmenityId[]
  photos: string[]
  summary: string
  description: string[]
  host: { name: string; initials: string; since: number; responseRate: number; languages: string[] }
  rules: string[]
  /** where the pin sits on the schematic map, 0–100 */
  x: number
  y: number
}

export type Experience = {
  id: string
  title: string
  cityId: string
  category: 'Food' | 'Adventure' | 'Culture' | 'Nature'
  price: number
  duration: string
  rating: number
  reviews: number
  group: string
  photo: string
  summary: string
  includes: string[]
  host: string
}

export const AMENITIES: Record<AmenityId, string> = {
  wifi: 'Fast Wi-Fi',
  kitchen: 'Full kitchen',
  pool: 'Pool',
  ac: 'Air conditioning',
  parking: 'Free parking',
  washer: 'Washer',
  workspace: 'Dedicated workspace',
  gym: 'Gym',
  breakfast: 'Breakfast included',
  pets: 'Pets welcome',
  fireplace: 'Fireplace',
  hottub: 'Hot tub',
  view: 'View worth the trip',
  beach: 'Beach access',
}

export const CITIES: City[] = [
  { id: 'lisbon', name: 'Lisbon', country: 'Portugal', region: 'Europe', blurb: 'Tiled staircases, trams, and the best light in Europe.', stays: 842, experiences: 96, from: 74, photo: 'hero-world', x: 30, y: 52 },
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', region: 'Asia', blurb: 'Temple gardens, quiet lanes, and a tea for every hour.', stays: 611, experiences: 128, from: 96, photo: 'stay-kyoto', x: 78, y: 46 },
  { id: 'cape-town', name: 'Cape Town', country: 'South Africa', region: 'Africa', blurb: 'Two oceans, one mountain, and long summer evenings.', stays: 528, experiences: 74, from: 68, photo: 'stay-cape', x: 52, y: 74 },
  { id: 'mexico-city', name: 'Mexico City', country: 'Mexico', region: 'Americas', blurb: 'Murals, markets, and a food scene with no closing time.', stays: 903, experiences: 112, from: 59, photo: 'stay-mexico', x: 18, y: 56 },
  { id: 'reykjavik', name: 'Reykjavík', country: 'Iceland', region: 'Europe', blurb: 'Black sand, blue water, and a sky that performs.', stays: 214, experiences: 58, from: 118, photo: 'stay-iceland', x: 26, y: 26 },
  { id: 'marrakech', name: 'Marrakech', country: 'Morocco', region: 'Africa', blurb: 'Courtyards, spice, and shade at exactly the right moment.', stays: 476, experiences: 83, from: 52, photo: 'stay-marrakech', x: 36, y: 48 },
  { id: 'cappadocia', name: 'Cappadocia', country: 'Türkiye', region: 'Asia', blurb: 'Balloons at dawn over a valley carved by hand.', stays: 189, experiences: 41, from: 64, photo: 'exp-balloons', x: 46, y: 44 },
  { id: 'zermatt', name: 'Zermatt', country: 'Switzerland', region: 'Europe', blurb: 'A car-free village under a mountain that needs no caption.', stays: 132, experiences: 37, from: 176, photo: 'exp-alps', x: 38, y: 38 },
]

export const STAYS: Stay[] = [
  {
    id: 'alfama-terrace-loft', name: 'Alfama Terrace Loft', cityId: 'lisbon', type: 'Loft',
    price: 128, cleaning: 46, rating: 4.92, reviews: 218, superhost: true, instantBook: true, freeCancellation: true,
    guests: 3, bedrooms: 1, beds: 2, baths: 1,
    amenities: ['wifi', 'kitchen', 'ac', 'washer', 'view', 'workspace'],
    photos: ['stay-lisbon', 'hero-world'],
    summary: 'Top floor of a tiled building, with a terrace over the river.',
    description: [
      'A one-bedroom loft on the fourth floor — no lift, and worth every step. The terrace faces west, so the last hour of light lands on the water and the whole city turns amber.',
      'The building is from 1897 and the tiles in the hall are original. Inside it is quiet, cool in summer, and set up for two people who want to cook at home half the week.',
    ],
    host: { name: 'Mariana', initials: 'MA', since: 2016, responseRate: 100, languages: ['Portuguese', 'English', 'Spanish'] },
    rules: ['No parties or events', 'Check-in after 3pm', 'Quiet hours 10pm–8am'],
    x: 34, y: 58,
  },
  {
    id: 'miradouro-studio', name: 'Miradouro Studio', cityId: 'lisbon', type: 'Studio',
    price: 96, cleaning: 34, rating: 4.78, reviews: 94, superhost: false, instantBook: true, freeCancellation: true,
    guests: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ['wifi', 'kitchen', 'ac', 'workspace'],
    photos: ['hero-world', 'stay-lisbon'],
    summary: 'Small, bright, and two minutes from the best viewpoint in the city.',
    description: [
      'A compact studio for two, with a proper desk by the window and a kitchenette that covers breakfast and one serious dinner.',
      'You are on a lane with three neighbours who all know each other, a bakery at one end and a viewpoint at the other.',
    ],
    host: { name: 'Tomás', initials: 'TO', since: 2019, responseRate: 96, languages: ['Portuguese', 'English'] },
    rules: ['Not suitable for children under 2', 'No smoking indoors'],
    x: 30, y: 54,
  },
  {
    id: 'machiya-garden-ryokan', name: 'Machiya Garden Ryokan', cityId: 'kyoto', type: 'Ryokan',
    price: 310, cleaning: 72, rating: 4.97, reviews: 156, superhost: true, instantBook: false, freeCancellation: true,
    guests: 4, bedrooms: 2, beds: 3, baths: 1,
    amenities: ['wifi', 'ac', 'breakfast', 'view', 'fireplace'],
    photos: ['stay-kyoto'],
    summary: 'A restored townhouse with a moss garden and a bath that faces it.',
    description: [
      'A 90-year-old machiya restored with the original beams, tatami floors and a small moss garden that the bath looks out onto.',
      'Breakfast is served in the room at the hour you choose: rice, grilled fish, pickles, miso, tea. The last two guests described it as the quietest night of their trip.',
    ],
    host: { name: 'Aiko', initials: 'AI', since: 2014, responseRate: 100, languages: ['Japanese', 'English'] },
    rules: ['Shoes off inside', 'No shoes on tatami', 'Children over 6 welcome'],
    x: 76, y: 44,
  },
  {
    id: 'gion-corner-house', name: 'Gion Corner House', cityId: 'kyoto', type: 'House',
    price: 184, cleaning: 58, rating: 4.85, reviews: 121, superhost: true, instantBook: true, freeCancellation: false,
    guests: 5, bedrooms: 3, beds: 3, baths: 2,
    amenities: ['wifi', 'kitchen', 'ac', 'washer', 'workspace'],
    photos: ['stay-kyoto', 'exp-streetfood'],
    summary: 'Three floors on a lane in Gion, built for a family or two couples.',
    description: [
      'A narrow house on three levels: living and kitchen at the bottom, two bedrooms in the middle, a third under the roof with a low window onto the street.',
      'It sits on a lantern-lit lane seventeen steps from a temple gate and about four minutes from a bus that gets you anywhere.',
    ],
    host: { name: 'Kenji', initials: 'KE', since: 2017, responseRate: 98, languages: ['Japanese', 'English', 'Korean'] },
    rules: ['No parties', 'Quiet after 9pm — it is a residential lane'],
    x: 80, y: 49,
  },
  {
    id: 'clifton-cliff-villa', name: 'Clifton Cliff Villa', cityId: 'cape-town', type: 'Villa',
    price: 420, cleaning: 95, rating: 4.95, reviews: 89, superhost: true, instantBook: false, freeCancellation: true,
    guests: 6, bedrooms: 3, beds: 4, baths: 3,
    amenities: ['wifi', 'kitchen', 'pool', 'parking', 'ac', 'view', 'beach', 'workspace'],
    photos: ['stay-cape'],
    summary: 'Glass, stone and an infinity pool above the Atlantic.',
    description: [
      'The terrace runs the full width of the house with an infinity pool on the ocean edge, and the mountain sits behind you like a wall.',
      'Three bedrooms all open outward; the main suite has the corner where you can watch the sun go down and the lights come up in the same hour.',
    ],
    host: { name: 'Thandi', initials: 'TH', since: 2015, responseRate: 100, languages: ['English', 'Afrikaans', 'Xhosa'] },
    rules: ['No parties or loud music', 'Pool: no diving', 'Maximum 6 guests'],
    x: 50, y: 78,
  },
  {
    id: 'bokaap-courtyard-flat', name: 'Bo-Kaap Courtyard Flat', cityId: 'cape-town', type: 'Apartment',
    price: 112, cleaning: 40, rating: 4.71, reviews: 167, superhost: false, instantBook: true, freeCancellation: true,
    guests: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ['wifi', 'kitchen', 'ac', 'workspace', 'washer'],
    photos: ['stay-cape', 'exp-alps'],
    summary: 'A pink-walled flat on the most photographed street in the city.',
    description: [
      'The flat sits behind a courtyard on a street painted in six colours. Inside it is simple, cool and restful — the noise of the city stops at the door.',
      'Walkable to the centre in 20 minutes, and the food market at the top of the road runs every morning.',
    ],
    host: { name: 'Yusuf', initials: 'YU', since: 2018, responseRate: 94, languages: ['English', 'Afrikaans'] },
    rules: ['No smoking', 'Not suitable for parties'],
    x: 54, y: 72,
  },
  {
    id: 'roma-courtyard-house', name: 'Roma Courtyard House', cityId: 'mexico-city', type: 'House',
    price: 149, cleaning: 52, rating: 4.88, reviews: 203, superhost: true, instantBook: true, freeCancellation: true,
    guests: 4, bedrooms: 2, beds: 2, baths: 2,
    amenities: ['wifi', 'kitchen', 'workspace', 'washer', 'pets', 'view'],
    photos: ['stay-mexico', 'exp-streetfood', 'hero-world'],
    summary: 'A courtyard, two bedrooms, and a fig tree older than the building.',
    description: [
      'Behind a plain door on a leafy street: a courtyard with a fig tree, then the house, which opens entirely onto it.',
      'The neighbourhood is full of small galleries and long lunches, and the best tacos within walking distance cost almost nothing.',
    ],
    host: { name: 'Carla', initials: 'CA', since: 2013, responseRate: 99, languages: ['Spanish', 'English', 'French'] },
    rules: ['Pets considered — ask first', 'No parties'],
    x: 16, y: 60,
  },
  {
    id: 'tiled-house-coyoacan', name: 'Tiled House in Coyoacán', cityId: 'mexico-city', type: 'House',
    price: 118, cleaning: 44, rating: 4.81, reviews: 142, superhost: false, instantBook: true, freeCancellation: false,
    guests: 3, bedrooms: 2, beds: 2, baths: 1,
    amenities: ['wifi', 'kitchen', 'workspace', 'washer'],
    photos: ['stay-mexico', 'exp-streetfood'],
    summary: 'Blue-tiled, on a cobbled street in the old quarter.',
    description: [
      'Two bedrooms around a small patio, in a house that has been in the same family for three generations.',
      'Coyoacán is the part of the city that still feels like a village: a market, a square, and bakeries that open at six.',
    ],
    host: { name: 'Diego', initials: 'DI', since: 2020, responseRate: 92, languages: ['Spanish', 'English'] },
    rules: ['Quiet after 11pm', 'No smoking indoors'],
    x: 21, y: 52,
  },
  {
    id: 'glass-cabin-north', name: 'Glass Cabin Under the Aurora', cityId: 'reykjavik', type: 'Cabin',
    price: 268, cleaning: 60, rating: 4.94, reviews: 118, superhost: true, instantBook: true, freeCancellation: true,
    guests: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ['wifi', 'kitchen', 'hottub', 'fireplace', 'view', 'parking'],
    photos: ['stay-iceland'],
    summary: 'A black cabin with a glass wall, a hot tub, and very little else.',
    description: [
      'One room, one wall of glass, one hot tub kept at 39°C. The nearest neighbour is a kilometre away and the nearest light is further than that.',
      'When the sky is clear between September and March, you do not need to leave the tub to watch it move.',
    ],
    host: { name: 'Sigríður', initials: 'SI', since: 2016, responseRate: 100, languages: ['Icelandic', 'English', 'Danish'] },
    rules: ['Remove shoes at the door', 'Do not leave the hot tub uncovered', 'No parties'],
    x: 24, y: 24,
  },
  {
    id: 'riad-with-plunge-pool', name: 'Riad with a Plunge Pool', cityId: 'marrakech', type: 'Riad',
    price: 176, cleaning: 55, rating: 4.9, reviews: 176, superhost: true, instantBook: false, freeCancellation: true,
    guests: 6, bedrooms: 3, beds: 4, baths: 3,
    amenities: ['wifi', 'pool', 'breakfast', 'ac', 'view', 'fireplace'],
    photos: ['stay-marrakech', 'hero-world'],
    summary: 'Green and white zellige, a courtyard, and shade all afternoon.',
    description: [
      'A three-bedroom riad around a courtyard with a plunge pool and orange trees, cool in the middle of the day when the medina is not.',
      'Breakfast is on the roof terrace: bread, honey, olives, eggs, and mint tea that keeps arriving.',
    ],
    host: { name: 'Nadia', initials: 'NA', since: 2012, responseRate: 100, languages: ['Arabic', 'French', 'English'] },
    rules: ['No smoking indoors', 'Modest dress in the medina', 'Maximum 6 guests'],
    x: 38, y: 46,
  },
  {
    id: 'cave-suite-balloon-view', name: 'Cave Suite with a Balloon View', cityId: 'cappadocia', type: 'House',
    price: 154, cleaning: 48, rating: 4.89, reviews: 231, superhost: true, instantBook: true, freeCancellation: true,
    guests: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ['wifi', 'ac', 'breakfast', 'view', 'fireplace'],
    photos: ['exp-balloons'],
    summary: 'Carved into the rock, with a terrace for the 6am show.',
    description: [
      'A suite cut into the soft stone, cool in summer and warm in winter, with a private terrace that faces the balloons at sunrise.',
      'Breakfast is brought to the terrace at whatever hour they fly — the host has been reading the wind for eleven years and is rarely wrong.',
    ],
    host: { name: 'Emre', initials: 'EM', since: 2015, responseRate: 97, languages: ['Turkish', 'English', 'German'] },
    rules: ['No smoking indoors', 'Breakfast served 5–10am'],
    x: 48, y: 42,
  },
  {
    id: 'chalet-with-matterhorn-view', name: 'Chalet with a Matterhorn View', cityId: 'zermatt', type: 'Cabin',
    price: 296, cleaning: 80, rating: 4.93, reviews: 97, superhost: true, instantBook: false, freeCancellation: true,
    guests: 5, bedrooms: 3, beds: 3, baths: 2,
    amenities: ['wifi', 'kitchen', 'fireplace', 'view', 'parking', 'breakfast'],
    photos: ['exp-alps', 'stay-iceland'],
    summary: 'Larch wood, a wood stove, and the mountain in the window.',
    description: [
      'An old chalet, restored: three bedrooms, a big table, a wood stove, and a balcony that looks straight at the mountain.',
      'The village is car-free — you arrive by train and the host meets you at the station with a sledge for the bags.',
    ],
    host: { name: 'Lena', initials: 'LE', since: 2017, responseRate: 99, languages: ['German', 'English', 'French'] },
    rules: ['No shoes upstairs', 'Wood stove: use only the supplied wood', 'No parties'],
    x: 40, y: 36,
  },
]

export const EXPERIENCES: Experience[] = [
  {
    id: 'balloons-sunrise', title: 'Sunrise balloon flight over the valley', cityId: 'cappadocia', category: 'Adventure',
    price: 190, duration: '3 hours', rating: 4.96, reviews: 412, group: 'Up to 16 in the basket',
    photo: 'exp-balloons',
    summary: 'Lift off before dawn and drift over the whole valley while the light comes up.',
    includes: ['Hotel pickup', 'Light breakfast before launch', '60-minute flight', 'Flight certificate'],
    host: 'Emre',
  },
  {
    id: 'night-market-food-walk', title: 'Night market food walk', cityId: 'mexico-city', category: 'Food',
    price: 58, duration: '3.5 hours', rating: 4.91, reviews: 288, group: 'Up to 8 guests',
    photo: 'exp-streetfood',
    summary: 'Eleven stalls, four neighbourhoods’ worth of recipes, one very full evening.',
    includes: ['All tastings', 'Market guide', 'Vegetarian route on request'],
    host: 'Carla',
  },
  {
    id: 'ridge-hike-alps', title: 'Ridge hike above the clouds', cityId: 'zermatt', category: 'Nature',
    price: 96, duration: '6 hours', rating: 4.88, reviews: 134, group: 'Up to 10 guests',
    photo: 'exp-alps',
    summary: 'A guided traverse on a high balcony trail, with the big peaks at eye level.',
    includes: ['Mountain guide', 'Cable-car tickets', 'Lunch pack', 'Poles on request'],
    host: 'Lena',
  },
  {
    id: 'tile-painting-workshop', title: 'Paint your own azulejo tile', cityId: 'lisbon', category: 'Culture',
    price: 44, duration: '2 hours', rating: 4.84, reviews: 176, group: 'Up to 12 guests',
    photo: 'stay-lisbon',
    summary: 'Learn the geometry behind the tiles on every wall in the city, then fire one of your own.',
    includes: ['All materials', 'Kiln firing and shipping', 'Small-group teaching'],
    host: 'Mariana',
  },
  {
    id: 'tea-ceremony', title: 'Morning tea ceremony in a garden', cityId: 'kyoto', category: 'Culture',
    price: 72, duration: '2 hours', rating: 4.95, reviews: 209, group: 'Up to 6 guests',
    photo: 'stay-kyoto',
    summary: 'Whisk, bowl, garden — and the four hundred years of etiquette that go with them.',
    includes: ['Tea and sweets', 'English-speaking host', 'Garden access before opening'],
    host: 'Aiko',
  },
  {
    id: 'desert-sunset-ride', title: 'Desert sunset ride and dinner', cityId: 'marrakech', category: 'Nature',
    price: 84, duration: '5 hours', rating: 4.79, reviews: 158, group: 'Up to 14 guests',
    photo: 'stay-marrakech',
    summary: 'Out past the palm line for the sunset, then dinner under a lantern-lit tent.',
    includes: ['Transport from the medina', 'Guided ride or camel trek', 'Dinner and music'],
    host: 'Nadia',
  },
]

export type Review = {
  id: string
  stayId: string
  author: string
  initials: string
  from: string
  rating: number
  months: string
  text: string
}

export const REVIEWS: Review[] = [
  { id: 'r1', stayId: 'alfama-terrace-loft', author: 'Hannah', initials: 'HA', from: 'Bristol, UK', rating: 5, months: 'March', text: 'The terrace is the whole point and the photographs do not oversell it. Mariana left a hand-drawn map of the neighbourhood that we used every single day.' },
  { id: 'r2', stayId: 'alfama-terrace-loft', author: 'Diego', initials: 'DI', from: 'Bogotá, Colombia', rating: 5, months: 'February', text: 'Four flights of stairs, as described. Worth it. The river turns pink at about eight, and you have a chair for it.' },
  { id: 'r3', stayId: 'machiya-garden-ryokan', author: 'Priya', initials: 'PR', from: 'Singapore', rating: 5, months: 'April', text: 'The quietest night of our trip. The garden bath at 7am with the moss still wet is the memory we came home with.' },
  { id: 'r4', stayId: 'machiya-garden-ryokan', author: 'Martin', initials: 'MA', from: 'Vienna, Austria', rating: 5, months: 'April', text: 'Aiko serves breakfast at the hour you ask for and then disappears. Perfect hosting, honestly.' },
  { id: 'r5', stayId: 'clifton-cliff-villa', author: 'Zanele', initials: 'ZA', from: 'Johannesburg, South Africa', rating: 5, months: 'January', text: 'We swam at sunrise and watched the mountain change colour. Six of us fitted easily and nobody wanted the last day.' },
  { id: 'r6', stayId: 'glass-cabin-north', author: 'Jonas', initials: 'JO', from: 'Hamburg, Germany', rating: 5, months: 'November', text: 'We saw the aurora on the second night from the hot tub. There is nothing else nearby, which is exactly the point.' },
  { id: 'r8', stayId: 'roma-courtyard-house', author: 'Sofia', initials: 'SO', from: 'Milan, Italy', rating: 5, months: 'March', text: 'The courtyard is where we ate every meal. Carla’s list of places to eat was better than any guidebook we bought.' },
  { id: 'r9', stayId: 'riad-with-plunge-pool', author: 'Tom', initials: 'TO', from: 'Melbourne, Australia', rating: 5, months: 'October', text: 'Breakfast on the roof, then back into the medina. Coming home to the courtyard in the afternoon heat was the luxury.' },
  { id: 'r10', stayId: 'chalet-with-matterhorn-view', author: 'Élise', initials: 'EL', from: 'Lyon, France', rating: 5, months: 'December', text: 'Lena met us at the station with a sledge for the bags. The stove was already lit. That is how a place should welcome you.' },
]

export const FILTER_TYPES: Stay['type'][] = ['Apartment', 'Loft', 'Studio', 'House', 'Villa', 'Ryokan', 'Cabin', 'Riad']

export const EXPERIENCE_CATEGORIES: Experience['category'][] = ['Food', 'Adventure', 'Culture', 'Nature']

/* ------------------------------------------------------------- collection rails */

export const COLLECTIONS = [
  { id: 'designed', title: 'Design-led stays', blurb: 'Places an architect would book.', ids: ['alfama-terrace-loft', 'machiya-garden-ryokan', 'clifton-cliff-villa', 'cave-suite-balloon-view'] },
  { id: 'quiet', title: 'Nowhere near anyone', blurb: 'For when the plan is no plan.', ids: ['glass-cabin-north', 'chalet-with-matterhorn-view', 'cave-suite-balloon-view', 'gion-corner-house'] },
  { id: 'city', title: 'Walk everywhere', blurb: 'Breakfast, market and museum on foot.', ids: ['miradouro-studio', 'bokaap-courtyard-flat', 'tiled-house-coyoacan', 'alfama-terrace-loft'] },
  { id: 'families', title: 'Room for everyone', blurb: 'Three bedrooms and a table big enough.', ids: ['gion-corner-house', 'clifton-cliff-villa', 'riad-with-plunge-pool', 'chalet-with-matterhorn-view'] },
]

export const PROMISES = [
  { title: 'Free cancellation', body: 'On most stays, up to 48 hours before check-in. The policy is on the listing, in plain words.', icon: 'calendar' },
  { title: 'Prices all-in', body: 'Cleaning and service fees are shown before you pay, not added at the last step.', icon: 'receipt' },
  { title: 'Every stay reviewed', body: 'Only guests who completed a booking can leave a review — no host-written praise.', icon: 'star' },
  { title: 'Support in 12 languages', body: 'Real people, wherever you are, whenever the flight lands.', icon: 'globe' },
]

export const FAQ = [
  { q: 'How do payments work?', a: 'You pay through Wayfarer when you book, in the currency you have chosen. This prototype does not take real payments — the card step is a demonstration and nothing is charged or stored.' },
  { q: 'What if I need to cancel?', a: 'Open My Trips, choose the booking, and cancel. The refund depends on the stay’s policy, which is shown on the listing and on your ticket — usually free up to 48 hours before check-in.' },
  { q: 'Can I change my dates after booking?', a: 'Yes, if the stay has space. Open the booking in My Trips and request new dates; the price difference is recalculated before anything is charged.' },
  { q: 'Is the price I see the price I pay?', a: 'Yes. Nightly rate × nights, plus cleaning and service fees, plus taxes where they apply — all itemised on the checkout page before you confirm.' },
  { q: 'Do you charge for currency conversion?', a: 'No. Prices are converted at the rate shown in the currency menu. This demo uses fixed rates so the numbers stay stable.' },
  { q: 'Who do I contact about a listing?', a: 'Message the host through the listing, or contact support. For anything urgent during a stay, support answers first.' },
]

export function stayById(id: string) {
  return STAYS.find((s) => s.id === id)
}

export function cityById(id: string) {
  return CITIES.find((c) => c.id === id)
}

export function cityName(id: string) {
  return cityById(id)?.name ?? ''
}

export function reviewsFor(stayId: string) {
  return REVIEWS.filter((r) => r.stayId === stayId)
}

export function experiencesIn(cityId: string) {
  return EXPERIENCES.filter((e) => e.cityId === cityId)
}
