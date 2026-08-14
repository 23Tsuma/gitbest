// ================================================================
// DIANI CONCIERGE - COMPREHENSIVE KNOWLEDGE BASE
// All website content extracted for RAG-powered AI answers
// ================================================================

import { PROPERTIES, Property } from "./properties";
import { HOTELS, Hotel } from "./hotels";

// ─── Types ────────────────────────────────────────────────────
export type KnowledgeCategory =
  | "property"
  | "hotel"
  | "service"
  | "attraction"
  | "company"
  | "policy"
  | "faq"
  | "activity";

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  category: KnowledgeCategory;
  tags: string[];
  keywords: string[];
  source?: string; // e.g., "Property Page: Bahari Dhow"
}

// ─── PROPERTY KNOWLEDGE ITEMS ──────────────────────────────────
function buildPropertyItems(): KnowledgeItem[] {
  return PROPERTIES.map((p: Property) => ({
    id: `property-${p.id}`,
    title: p.name,
    content: `${p.name} is a ${p.type.toLowerCase()} located in ${p.location}, Diani Beach. It costs KES ${p.price.toLocaleString()} ($${p.priceUSD}) per night. It has a rating of ${p.rating} out of 5 from ${p.reviews} reviews. It accommodates ${p.minGuests} to ${p.maxGuests} guests with ${p.beds} beds and ${p.baths} bathrooms. Minimum stay: ${p.minStay} night(s). Amenities include: ${p.tags.join(", ")}. ${p.badge ? `Badge: ${p.badge}. ` : ""}Description: ${p.description}`,
    category: "property" as KnowledgeCategory,
    tags: [...p.tags, p.type, p.location, p.badge ? p.badge : ""].filter(Boolean),
    keywords: [p.name, p.type, p.location, ...p.tags, ...p.name.split(" "), ...p.description.split(" ").slice(0, 10)],
    source: `Property Page: ${p.name}`,
  }));
}

// ─── HOTEL KNOWLEDGE ITEMS ─────────────────────────────────────
function buildHotelItems(): KnowledgeItem[] {
  return HOTELS.map((h: Hotel) => ({
    id: `hotel-${h.id}`,
    title: h.name,
    content: `${h.name} is a ${h.propertyType.toLowerCase()} in ${h.destination}. It has a guest rating of ${h.guestRating}. Beachfront status: ${h.beachfrontStatus}. Price range: KES ${h.priceMinKes.toLocaleString()} to KES ${h.priceMaxKes.toLocaleString()} per night. Amenities: ${h.swimmingPool ? "Swimming pool, " : ""}${h.breakfastIncluded ? "Breakfast included, " : ""}${h.freeWifi ? "Free WiFi, " : ""}${h.freeCancellation ? "Free cancellation" : ""}.`,
    category: "hotel" as KnowledgeCategory,
    tags: [h.propertyType, h.destination, h.beachfrontStatus, ...(h.swimmingPool ? ["Pool"] : []), ...(h.breakfastIncluded ? ["Breakfast"] : []), ...(h.freeWifi ? ["WiFi"] : [])],
    keywords: [h.name, h.propertyType, h.destination, ...h.name.split(" ")],
    source: `Hotel Page: ${h.name}`,
  }));
}

// ─── SERVICE KNOWLEDGE ITEMS ───────────────────────────────────
const SERVICE_ITEMS: KnowledgeItem[] = [
  {
    id: "service-airport-transfers",
    title: "Airport & Airstrip Transfers",
    content: "We offer bespoke coastal transfers from Moi International Airport, Ukunda Airstrip, and Wilson Airport to your Diani accommodation. Fleet options: Executive Sedan (up to 3 passengers, from $85), Luxury Multi-Van (up to 7 passengers, from $140), 4x4 Safari Cruiser (up to 6 passengers, from $195). Features: flight tracking for pickup planning, comfort options, local routing to bypass ferry queues, and 24/7 concierge dispatch. Contact: +254 792 850 349 or email transfers@example.com.",
    category: "service",
    tags: ["Airport", "Transfer", "Transport", "Sedan", "Van", "4x4"],
    keywords: ["airport transfer", "airstrip transfer", "Moi International", "Ukunda", "Wilson", "sedan", "multi-van", "4x4", "safari cruiser", "pickup", "drop-off"],
    source: "Service Page: Airport Transfers",
  },
  {
    id: "service-sgr-transfers",
    title: "SGR Train Transfers",
    content: "We provide private transfers from Mombasa Miritini SGR Station to your Diani beach stay. Our drivers match train schedules (Morning Inter-County, Afternoon Express, Night Passenger train) and pick you up outside Miritini Terminus. We use the Dongo Kundu bypass routes to avoid Likoni ferry delays. All coach classes served: Economy, First Class, and Premium Class. Driver details sent to your phone before departure.",
    category: "service",
    tags: ["SGR", "Train", "Miritini", "Mombasa", "Transfer", "Madaraka Express"],
    keywords: ["SGR", "train transfer", "Miritini", "Madaraka Express", "station pickup", "Mombasa", "economy class", "first class", "premium class"],
    source: "Service Page: SGR Transfers",
  },
  {
    id: "service-safaris",
    title: "Wildlife Safaris",
    content: "We offer custom safari experiences from Diani Beach. Options include: Tsavo East (Land of Red Elephants), Shimba Hills Reserve (day trip), Tsavo West & Mzima Springs, and Maasai Mara (fly-in safari). Features: immersive game drives with KWS-certified guides, 4x4 land cruisers, family-friendly packages, and seamless departures from your Diani hotel. Duration: 1-day excursions to multi-day packages.",
    category: "service",
    tags: ["Safari", "Wildlife", "Tsavo", "Shimba Hills", "Maasai Mara", "Game Drive"],
    keywords: ["safari", "wildlife", "Tsavo East", "Tsavo West", "Shimba Hills", "Maasai Mara", "game drive", "elephant", "lion", "4x4", "KWS certified"],
    source: "Service Page: Safaris",
  },
  {
    id: "service-excursions",
    title: "Local Excursions & Activities",
    content: "We offer curated excursions around Diani Beach. Ocean & Beach Days: private dhow trips to Kisite Marine Park, snorkeling, sandbank picnics, sunset cruises. Culture & Local Life: Kaya Kinondo Sacred Forest walks, village visits. Adventure: jet-skiing, quad biking, kitesurfing lessons, scuba diving. Concierge coordination with vetted operators, clear pricing, and round-trip transport. Time slots: Morning (08:00), Afternoon (13:30), Sunset (16:00).",
    category: "service",
    tags: ["Excursion", "Activity", "Dhow", "Snorkeling", "Kisite", "Kitesurfing", "Diving"],
    keywords: ["excursion", "activity", "dhow trip", "snorkeling", "Kisite Marine Park", "sandbank", "sunset cruise", "Kaya Kinondo", "jet-ski", "quad bike", "kitesurfing", "scuba diving"],
    source: "Service Page: Excursions",
  },
  {
    id: "service-vehicle-rentals",
    title: "Vehicle Rentals",
    content: "Self-drive vehicle rentals in Diani Beach. Cars: Sedan Car Rental (KES 6,500/day, rating 4.6), SUV/4x4 Rental (KES 9,800/day, rating 4.7). Motorbikes: Standard Motorbike (KES 3,200/day, rating 4.4), Sport Motorbike (KES 3,800/day, rating 4.5). Includes basic insurance, clean serviced vehicles, helmets for bikes. Book via WhatsApp.",
    category: "service",
    tags: ["Vehicle", "Rental", "Car", "Motorbike", "SUV", "Self-Drive"],
    keywords: ["vehicle rental", "car rental", "motorbike rental", "sedan", "SUV", "4x4", "self-drive", "Diani rental", "motorcycle"],
    source: "Service Page: Vehicle Rentals",
  },
];

// ─── ATTRACTION KNOWLEDGE ITEMS ────────────────────────────────
const ATTRACTION_ITEMS: KnowledgeItem[] = [
  {
    id: "attraction-diani-beach",
    title: "Diani Beach",
    content: "Diani Beach is an award-winning 17km white sand beach on the Kenyan coast. It offers turquoise waters, swimming, sunsets, water sports, and is consistently ranked among Africa's best beaches. Located 3 minutes from most accommodations.",
    category: "attraction",
    tags: ["Beach", "Nature", "Swimming", "Sunset"],
    keywords: ["Diani Beach", "white sand", "swimming", "sunset", "beach", "Indian Ocean"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-ukunda-airstrip",
    title: "Ukunda Airstrip",
    content: "Ukunda Airstrip is the main entry point for flights into Diani and the South Coast region. Located 10 minutes from most Diani accommodations. Served by domestic airlines from Nairobi and other Kenyan cities.",
    category: "attraction",
    tags: ["Transport", "Airport", "Flight"],
    keywords: ["Ukunda Airstrip", "flight", "airport", "Diani airport", "domestic flight"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-diani-shopping-centre",
    title: "Diani Shopping Centre",
    content: "Diani Shopping Centre offers restaurants, supermarkets, and local shops in one convenient place. Located 5 minutes from most accommodations. Great for groceries, souvenirs, and dining.",
    category: "attraction",
    tags: ["Shopping", "Restaurant", "Lifestyle"],
    keywords: ["Diani Shopping Centre", "shopping", "supermarket", "restaurant", "souvenirs", "groceries"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-colobus-conservation",
    title: "Colobus Conservation",
    content: "Colobus Conservation is a wildlife protection center focused on endangered colobus monkeys. Located 12 minutes from Diani. Visitors can learn about conservation efforts, see monkeys, and walk nature trails.",
    category: "attraction",
    tags: ["Wildlife", "Nature", "Monkeys", "Conservation"],
    keywords: ["Colobus Conservation", "colobus monkey", "wildlife", "conservation", "nature walk"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-kongo-mosque",
    title: "Kongo Mosque",
    content: "Kongo Mosque is one of Kenya's oldest Swahili cultural landmarks with ocean views. Located 8 minutes from Diani. A historic heritage site showcasing coastal Islamic architecture.",
    category: "attraction",
    tags: ["Heritage", "Culture", "History", "Religious"],
    keywords: ["Kongo Mosque", "heritage", "Swahili", "cultural landmark", "historic"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-shimba-hills",
    title: "Shimba Hills Reserve",
    content: "Shimba Hills Reserve is a lush forest reserve near Diani with elephants, giraffes, and scenic viewpoints. Located 35 minutes from Diani. Offers day trips with guided game drives.",
    category: "attraction",
    tags: ["Safari", "Wildlife", "Forest", "Elephant"],
    keywords: ["Shimba Hills", "reserve", "elephant", "giraffe", "safari", "forest", "day trip"],
    source: "Nearby Attractions Page",
  },
  {
    id: "attraction-ali-barbour-cave",
    title: "Ali Barbour's Cave Restaurant",
    content: "Ali Barbour's Cave Restaurant is a unique candlelit dining experience inside a natural coral cave. Located in Diani. Known for romantic dinners, seafood, and atmospheric setting. A must-visit for couples and special occasions.",
    category: "attraction",
    tags: ["Dining", "Restaurant", "Romantic", "Cave"],
    keywords: ["Ali Barbour", "cave restaurant", "candlelit dinner", "romantic dining", "Diani restaurant"],
    source: "Diani Map Page",
  },
];

// ─── COMPANY INFORMATION ────────────────────────────────────────
const COMPANY_ITEMS: KnowledgeItem[] = [
  {
    id: "company-about",
    title: "About Mum's Backpackers",
    content: "Mum's Backpackers is a dedicated accommodation marketing and booking platform focused on connecting travelers with the finest villas, cottages, furnished apartments, resorts, and holiday homes in Diani Beach, Kenya. We work with property owners to market accommodations to domestic and international tourists. Our mission is to simplify the accommodation search process by providing reliable information, quality property listings, and personalized booking assistance. We offer commission-based partnership model, promoting properties to a wide audience. Contact: +254 792 850 349, info@mumsbackpackers.com, Diani Beach Road, Kenya.",
    category: "company",
    tags: ["About", "Company", "Mission", "Vision", "Booking Platform"],
    keywords: ["about us", "Mum's Backpackers", "booking platform", "accommodation marketing", "Diani Beach", "mission", "vision"],
    source: "About Us Page",
  },
  {
    id: "company-contact",
    title: "Contact Information",
    content: "You can reach Mum's Backpackers Diani Concierge via: Phone/WhatsApp: +254 792 850 349, Email: info@mumsbackpackers.com, Location: Diani Beach Road, Kenya. Office address: Diani Beach, Ratinga Area. For reservations: reservations@monikasafaris.com or +254 723 470 690.",
    category: "company",
    tags: ["Contact", "Phone", "Email", "WhatsApp", "Address"],
    keywords: ["contact", "phone", "email", "WhatsApp", "+254 792 850 349", "address", "Diani Beach Road", "Ratinga"],
    source: "Footer / Contact Section",
  },
  {
    id: "company-whatsapp",
    title: "WhatsApp Booking & Concierge",
    content: "Our WhatsApp concierge is available at +254 792 850 349. You can book accommodations, arrange transfers, plan excursions, inquire about safaris, and get personalized travel recommendations via WhatsApp. We typically respond within minutes.",
    category: "company",
    tags: ["WhatsApp", "Booking", "Concierge"],
    keywords: ["WhatsApp", "concierge", "booking", "message", "chat", "+254 792 850 349"],
    source: "Website Contact",
  },
];

// ─── POLICY ITEMS ──────────────────────────────────────────────
const POLICY_ITEMS: KnowledgeItem[] = [
  {
    id: "policy-booking",
    title: "Booking Policy",
    content: "Reservations can be made through our website booking modal or via WhatsApp at +254 792 850 349. A reservation request collects check-in/check-out dates, number of adults and children, room type, full name, email, phone, and special requests. You will receive a reservation reference number. Final confirmation is sent via email and SMS. Minimum stay requirements vary by property (1-3 nights).",
    category: "policy",
    tags: ["Booking", "Reservation", "Policy"],
    keywords: ["booking policy", "reservation", "how to book", "confirm booking", "minimum stay"],
    source: "Booking Modal",
  },
  {
    id: "policy-privacy",
    title: "Privacy Policy",
    content: "Mum's Backpackers respects your privacy. Personal information collected during booking (name, email, phone) is used solely for reservation processing and communication. Your data is secure and not shared with third parties except as necessary for your stay.",
    category: "policy",
    tags: ["Privacy", "Data", "Security"],
    keywords: ["privacy policy", "personal data", "information", "secure", "GDPR"],
    source: "Privacy Page",
  },
  {
    id: "policy-cancellation",
    title: "Cancellation Policy",
    content: "Cancellation policies vary by property. Some hotels offer free cancellation. Please check with our concierge team for specific property cancellation terms. Contact us via WhatsApp at +254 792 850 349 for cancellation requests.",
    category: "policy",
    tags: ["Cancellation", "Refund", "Policy"],
    keywords: ["cancellation", "cancel booking", "refund", "free cancellation"],
    source: "Website Policies",
  },
];

// ─── ACTIVITIES / FAQ ITEMS ───────────────────────────────────
const FAQ_ITEMS: KnowledgeItem[] = [
  {
    id: "faq-best-time",
    title: "Best Time to Visit Diani Beach",
    content: "The best time to visit Diani Beach is during the dry seasons: December to March and July to October. These months offer sunny weather, calm seas, and ideal conditions for beach activities, snorkeling, and safaris. The rainy seasons are April-June (long rains) and November (short rains).",
    category: "faq",
    tags: ["Weather", "Best Time", "Seasons", "Travel Tips"],
    keywords: ["best time to visit", "weather", "dry season", "rainy season", "when to go", "Diani climate"],
    source: "Travel Guide",
  },
  {
    id: "faq-how-to-get-there",
    title: "How to Get to Diani Beach",
    content: "You can reach Diani Beach by: 1) Fly to Moi International Airport (MBA) in Mombasa, then take a 45-minute drive via Likoni Ferry or Dongo Kundu bypass. 2) Fly directly to Ukunda Airstrip (UKA) from Nairobi Wilson Airport (30-min flight). 3) Take the SGR Madaraka Express train from Nairobi to Mombasa Miritini Station, then arrange a transfer to Diani. We provide airport and SGR transfer services.",
    category: "faq",
    tags: ["Transport", "Getting Here", "Directions", "Travel"],
    keywords: ["how to get to Diani", "fly to Diani", "Ukunda Airstrip", "Mombasa airport", "SGR train", "directions", "travel to Diani"],
    source: "Travel Guide",
  },
  {
    id: "faq-tip-water",
    title: "Is the Water Safe to Drink?",
    content: "Tap water in Diani is generally not recommended for drinking. Most accommodations provide filtered or bottled water. We recommend drinking bottled water, which is readily available at local shops and supermarkets. All our partner properties offer safe drinking water for guests.",
    category: "faq",
    tags: ["Health", "Water", "Safety", "Tips"],
    keywords: ["water safe", "drinking water", "tap water", "bottled water", "health", "safety tips"],
    source: "Travel Tips",
  },
  {
    id: "faq-currency",
    title: "Currency & Payments in Diani",
    content: "The local currency is Kenyan Shilling (KES). US Dollars are widely accepted at hotels, resorts, and tour operators. Major credit cards (Visa, Mastercard) are accepted at most hotels and larger establishments. ATMs are available at Diani Shopping Centre. Mobile money (M-Pesa) is widely used. Contact us for pricing in your preferred currency.",
    category: "faq",
    tags: ["Currency", "Money", "Payments", "KES"],
    keywords: ["currency", "Kenyan Shilling", "KES", "US Dollar", "credit card", "M-Pesa", "ATM", "payment"],
    source: "Travel Tips",
  },
  {
    id: "faq-language",
    title: "Languages Spoken in Diani",
    content: "The main languages spoken in Diani Beach are: English (widely spoken in tourism), Swahili (Kiswahili - the national language), and German (many tourists from Germany visit Diani). French is also spoken at some establishments. Our concierge can assist in English, Swahili, German, and French.",
    category: "faq",
    tags: ["Language", "Communication", "Swahili", "English"],
    keywords: ["languages", "English", "Swahili", "Kiswahili", "German", "French", "communication"],
    source: "Travel Tips",
  },
  {
    id: "faq-itin-3days",
    title: "3-Day Diani Itinerary",
    content: "Recommended 3-day Diani itinerary: Day 1 - Arrive and explore. Check in, hit the beach, snorkeling at Tiwi Beach/Blue Lagoon, sunset drinks at Nomad Beach Bar, dinner at Sails Beach Bar. Day 2 - Adventure. Kite surfing lesson or skydiving, quad biking along the beach, evening at Ali Barbour's Cave Restaurant. Day 3 - Island escape. Full-day Wasini Island trip: dolphin watching, mangrove forest walk, snorkeling in marine park, seafood lunch.",
    category: "faq",
    tags: ["Itinerary", "Travel Plan", "Activities", "3 Days"],
    keywords: ["3 day itinerary", "Diani itinerary", "what to do in Diani", "travel plan", "itinerary 3 days"],
    source: "AI Travel Planner",
  },
  {
    id: "faq-activities",
    title: "Things to Do in Diani Beach",
    content: "Top activities in Diani Beach: 1) Snorkeling and scuba diving at Kisite Marine Park, 2) Kite surfing (Diani is world-famous for kite surfing), 3) Skydiving over the Indian Ocean, 4) Dhow sunset cruises, 5) Quad biking along the beach, 6) Visit Colobus Conservation center, 7) Dinner at Ali Barbour's Cave Restaurant, 8) Day trip to Wasini Island, 9) Safari to Tsavo East or Shimba Hills, 10) Shopping at Diani Shopping Centre.",
    category: "faq",
    tags: ["Activities", "Things to Do", "Attractions", "Adventure"],
    keywords: ["things to do", "activities", "Diani activities", "water sports", "snorkeling", "kite surfing", "skydiving", "dhow cruise"],
    source: "Travel Guide",
  },
  {
    id: "faq-honeymoon",
    title: "Honeymoon in Diani Beach",
    content: "Diani Beach is perfect for honeymoons. Recommended romantic experiences: Dinner at Ali Barbour's Cave Restaurant (inside a coral cave), sunset dhow cruise on the Indian Ocean, couples spa at Leopard Beach Resort, private dolphin watching to Kisite. Recommended honeymoon properties: Bahari Dhow (beachfront luxury villa, KES 28,500/night), Diani Pearl Resort (honeymoon pick, KES 20,000/night), Flamboyant Villa (private luxury, KES 22,000/night).",
    category: "faq",
    tags: ["Honeymoon", "Romantic", "Couples", "Wedding"],
    keywords: ["honeymoon", "romantic", "couples", "honeymoon suite", "romantic dinner", "sunset cruise", "couples spa"],
    source: "AI Travel Planner / Property Pages",
  },
  {
    id: "faq-family",
    title: "Family Vacation in Diani",
    content: "Diani Beach is excellent for family vacations. Recommended family-friendly properties: Apple Mango Apartments (up to 8 guests, pool, garden, KES 10,000/night), Enzi Furnished Apartments (up to 7 guests, pool, kitchen, KES 8,000/night), Bahari Dhow (up to 10 guests, beachfront, KES 28,500/night). Family activities: Colobus Conservation monkey walk, beginner snorkeling at Tiwi Beach, Diani beach cycling, Wasini Island day trip.",
    category: "faq",
    tags: ["Family", "Kids", "Children", "Group"],
    keywords: ["family vacation", "kids", "children", "family friendly", "family activities", "group stay"],
    source: "AI Travel Planner / Property Pages",
  },
  {
    id: "faq-budget",
    title: "Budget Travel in Diani",
    content: "Diani can be enjoyed on a budget. Budget accommodation: Mum's Backpackers (dorm from KES 2,200/night, best social hostel in Diani). Budget tips: Eat at local mama ntilie joints (KES 300 for a full meal), use tuk-tuks (KES 100-200 per trip), free beaches are stunning, happy hour at 40 Thieves (4-6pm daily). Total daily budget of KES 4,000-6,000 (≈$30-45) is comfortable.",
    category: "faq",
    tags: ["Budget", "Backpacker", "Cheap", "Money Saving"],
    keywords: ["budget travel", "backpacker", "cheap", "hostel", "dorm", "budget tips", "affordable", "low cost"],
    source: "AI Travel Planner",
  },
];

// ─── COMBINED KNOWLEDGE BASE ──────────────────────────────────
export const KNOWLEDGE_BASE: KnowledgeItem[] = [
  ...buildPropertyItems(),
  ...buildHotelItems(),
  ...SERVICE_ITEMS,
  ...ATTRACTION_ITEMS,
  ...COMPANY_ITEMS,
  ...POLICY_ITEMS,
  ...FAQ_ITEMS,
];

// ─── HELPER: Search by category ───────────────────────────────
export function getItemsByCategory(category: KnowledgeCategory): KnowledgeItem[] {
  return KNOWLEDGE_BASE.filter(item => item.category === category);
}

// ─── HELPER: Get all property names ──────────────────────────
export function getPropertyNames(): string[] {
  return PROPERTIES.map(p => p.name);
}

// ─── HELPER: Get property by name ────────────────────────────
export function getPropertyByName(name: string): Property | undefined {
  return PROPERTIES.find(
    p => p.name.toLowerCase() === name.toLowerCase() ||
         p.name.toLowerCase().includes(name.toLowerCase())
  );
}

// ─── HELPER: Get all hotel names ─────────────────────────────
export function getHotelNames(): string[] {
  return HOTELS.map(h => h.name);
}

// ─── HELPER: Get hotel by name ───────────────────────────────
export function getHotelByName(name: string): Hotel | undefined {
  return HOTELS.find(
    h => h.name.toLowerCase() === name.toLowerCase() ||
         h.name.toLowerCase().includes(name.toLowerCase())
  );
}

export { PROPERTIES, HOTELS };

