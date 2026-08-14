// ================================================================
// RAG PIPELINE - Retrieval Augmented Generation (local)
// Answers questions based on website knowledge base content
// ================================================================

import { search, SearchResult } from "./searchEngine";
import { classifyIntent, extractPropertyFilters, UserIntent, PropertyFilter } from "./intentClassifier";
import { getOrCreateSession, addMessage, updatePreferences, detectPropertyReference, getConversationContext, updateSession } from "./conversationMemory";
import { PROPERTIES, HOTELS, KNOWLEDGE_BASE, getPropertyByName } from "../data/knowledgeBase";

function recommendProperties(filter: PropertyFilter): string {
  let matches = PROPERTIES.filter(p => {
    if (filter.maxPrice && p.price > filter.maxPrice) return false;
    if (filter.minPrice && p.price < filter.minPrice) return false;
    if (filter.minGuests && p.maxGuests < filter.minGuests) return false;
    if (filter.maxGuests && p.minGuests > filter.maxGuests) return false;
    if (filter.amenities && filter.amenities.length > 0) {
      const hasAll = filter.amenities.every(a =>
        p.tags.some(t => t.toLowerCase().includes(a.toLowerCase()))
      );
      if (!hasAll) return false;
    }
    if (filter.type) {
      const typeMap: Record<string, string[]> = {
        villa: ["Private Villa", "Garden Villa", "Beachfront Luxury Villa"],
        cottage: ["Coastal Cottage"],
        apartment: ["Luxury Apartments", "Furnished Suites"],
        backpacker: ["Beachside Lodge"],
        dorm: ["Beachside Lodge"],
        hotel: ["Hotel"],
        lodge: ["Lodge"],
      };
      const matchingTypes = typeMap[filter.type.toLowerCase()];
      if (matchingTypes && !matchingTypes.includes(p.type)) return false;
      if (!matchingTypes && filter.type) {
        const general = p.name.toLowerCase().includes(filter.type.toLowerCase()) ||
                       p.type.toLowerCase().includes(filter.type.toLowerCase());
        if (!general) return false;
      }
    }
    return true;
  });

  if (filter.maxPrice) {
    matches.sort((a, b) => Math.abs(a.price - filter.maxPrice!) - Math.abs(b.price - filter.maxPrice!));
  } else {
    matches.sort((a, b) => b.rating - a.rating);
  }

  let hotelMatches: typeof HOTELS = [];
  if (!filter.type || /hotel|resort|lodge/i.test(filter.type || "")) {
    hotelMatches = HOTELS.filter(h => {
      if (filter.maxPrice && h.priceMinKes > filter.maxPrice) return false;
      if (filter.minPrice && h.priceMaxKes < filter.minPrice) return false;
      return true;
    });
  }

  const parts: string[] = [];
  if (matches.length > 0) {
    parts.push("Based on your requirements, here are my recommendations:\n");
    parts.push("\u{1F3E1} **Properties:**");
    for (const p of matches.slice(0, 4)) {
      parts.push(`  \u2022 **${p.name}** \u2014 ${p.type}`);
      parts.push(`    KES ${p.price.toLocaleString()}/night | ${p.minGuests}\u2013${p.maxGuests} guests | \u2B50 ${p.rating}`);
      parts.push(`    ${p.tags.slice(0, 3).join(" \u00B7 ")}`);
    }
  }
  const isPropertyType = filter.type && /villa|cottage|backpacker/i.test(filter.type);
  if (hotelMatches.length > 0 && !isPropertyType) {
    if (matches.length > 0) parts.push("");
    parts.push("\u{1F3E8} **Hotels:**");
    for (const h of hotelMatches.slice(0, 3)) {
      parts.push(`  \u2022 **${h.name}** \u2014 ${h.propertyType}`);
      parts.push(`    KES ${h.priceMinKes.toLocaleString()}\u2013${h.priceMaxKes.toLocaleString()}/night | \u2B50 ${h.guestRating}`);
      const features: string[] = [h.beachfrontStatus];
      if (h.swimmingPool) features.push("Pool");
      if (h.freeWifi) features.push("WiFi");
      if (h.breakfastIncluded) features.push("Breakfast");
      parts.push(`    ${features.join(" \u00B7 ")}`);
    }
  }
  if (matches.length === 0 && hotelMatches.length === 0) {
    parts.push("I couldn't find exact matches for your criteria. Here are some suggestions:");
    parts.push("  \u2022 Try adjusting your budget range");
    parts.push("  \u2022 Broaden your amenity requirements");
    parts.push("  \u2022 Check our full property list at /stay");
    parts.push("\nOr tell me more about what you're looking for and I'll refine the search!");
  } else {
    parts.push("\n\u{1F4A1} Would you like me to check availability or book any of these?");
  }
  return parts.join("\n");
}

function generateItinerary(text: string): string {
  const lower = text.toLowerCase();
  const isHoneymoon = /honeymoon|romantic|couple/.test(lower);
  const isFamily = /family|kids|children/.test(lower);
  const isBudget = /budget|backpacker|cheap/.test(lower);
  const isAdventure = /adventure|active|thrill|kite|diving|snorkel|skydive/.test(lower);
  const days = text.match(/(\d+)\s*(day|night)/i);
  const numDays = days ? Math.min(parseInt(days[1]), 7) : 3;
  const theme = isHoneymoon ? "Honeymoon \u{1F495}" : isFamily ? "Family \u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}" : isBudget ? "Budget \u{1F392}" : isAdventure ? "Adventure \u{1F3C4}" : "Explorer \u{1F334}";
  let it = `**${theme} Itinerary \u2014 ${numDays} Day${numDays > 1 ? "s" : ""}**\n\n`;
  if (isHoneymoon) {
    it += "**Day 1 \u2014 Arrive & Unwind \u{1F495}**\n\u2022 Check into your romantic accommodation\n\u2022 Sunset dhow cruise with champagne\n\u2022 Candlelit dinner at Ali Barbour's Cave Restaurant\n\n";
    it += "**Day 2 \u2014 Explore Together \u{1F30A}**\n\u2022 Morning couples spa at Leopard Beach Resort\n\u2022 Private snorkeling trip to Kisite Marine Park\n\u2022 Beachfront dinner at your villa\n\n";
    if (numDays >= 3) { it += "**Day 3 \u2014 Relax & Romance \u{1F305}**\n\u2022 Breakfast in bed\n\u2022 Beach walk and swimming\n\u2022 Farewell sunset dinner on the sand\n"; }
  } else if (isFamily) {
    it += "**Day 1 \u2014 Beach Fun \u{1F3D6}\uFE0F**\n\u2022 Check in and hit the beach\n\u2022 Kids snorkeling at shallow reefs\n\u2022 Family dinner at beachfront restaurant\n\n";
    it += "**Day 2 \u2014 Adventure \u{1F412}**\n\u2022 Morning visit to Colobus Conservation\n\u2022 Afternoon at Diani Shopping Centre\n\u2022 Evening pool time and games\n\n";
    if (numDays >= 3) { it += "**Day 3 \u2014 Island Day Trip \u{1F6A4}**\n\u2022 Wasini Island dolphin watching\n\u2022 Mangrove forest walk\n\u2022 Seafood lunch on the beach\n"; }
  } else if (isBudget) {
    it += "**Day 1 \u2014 Explore Free \u{1F3D6}\uFE0F**\n\u2022 Free beach day at Diani Beach\n\u2022 Walk to Galu Beach for sunset\n\u2022 Dinner at local mama ntilie (KES 300)\n\n";
    it += "**Day 2 \u2014 Adventure on a Budget \u{1F412}**\n\u2022 Colobus Conservation (low entry fee)\n\u2022 Snorkeling from shore (rent gear KES 500)\n\u2022 Happy hour at 40 Thieves (4-6pm)\n\n";
    if (numDays >= 3) { it += "**Day 3 \u2014 Island Day \u{1F305}**\n\u2022 Shared dhow trip to Wasini Island\n\u2022 Snorkeling & seafood lunch\n\u2022 Sunset at Galu Beach (free!)\n"; }
  } else {
    it += "**Day 1 \u2014 Arrive & Unwind \u{1F30A}**\n\u2022 Check in and explore the beach\n\u2022 Sunset cocktails at Nomad Beach Bar\n\u2022 Dinner at Sails Beach Bar\n\n";
    it += "**Day 2 \u2014 Full Adventure \u{1FAA1}**\n\u2022 Kite surfing or skydiving in the morning\n\u2022 Quad biking along the beach\n\u2022 Dinner at Ali Barbour's Cave Restaurant\n\n";
    if (numDays >= 3) { it += "**Day 3 \u2014 Island Escape \u{1F42C}**\n\u2022 Full day Wasini Island trip\n\u2022 Dolphin watching & snorkeling\n\u2022 Mangrove forest walk & seafood lunch\n"; }
  }
  it += "\n\u{1F4A1} **Tip:** I can help book accommodations, activities, and transfers for this itinerary!";
  return it;
}

function bookingAssistant(text: string): string {
  const lower = text.toLowerCase();
  const hasDates = /(\d{1,2}\/\d{1,2}\/\d{2,4})|(\d{4}-\d{2}-\d{2})|(january|february|march|april|may|june|july|august|september|october|november|december)/i.test(lower);
  const hasGuests = /\d+\s*(guest|person|people|adult)/i.test(lower);
  const hasBudget = /(kes|ksh|\$|usd|budget|cost|price)/i.test(lower);
  let response = "I'd be happy to help you book! \u{1F389}\n\n";
  response += "To proceed, I need a few details:\n";
  if (!hasDates) response += "\u{1F4C5} **Check-in & Check-out dates** \u2014 When are you planning to arrive and leave?\n";
  if (!hasGuests) response += "\u{1F465} **Number of guests** \u2014 How many people will be staying?\n";
  if (!hasBudget) response += "\u{1F4B0} **Budget** \u2014 What's your approximate budget per night?\n\n";
  response += "Please share these details, and I'll find the perfect accommodation for you!";
  return response;
}

function buildAnswerFromResults(results: SearchResult[], query: string): string {
  if (results.length === 0) {
    return "I'm not sure about that. Could you rephrase your question? You can also check our website pages or contact us on WhatsApp at +254 792 850 349 for more details.";
  }
  const top = results[0];
  const sources = results.slice(0, 3).map(r => r.item.source).filter(Boolean);
  let answer = top.item.content;
  if (sources.length > 0) {
    answer += `\n\n\u{1F4DA} **Source${sources.length > 1 ? "s" : ""}:** ${sources.join(", ")}`;
  }
  if (results.length > 1) {
    answer += "\n\n\u{1F4A1} **Also relevant:**";
    for (const r of results.slice(1, 3)) {
      answer += `\n\u2022 ${r.item.title}: ${r.item.content.slice(0, 120)}\u2026`;
    }
  }
  return answer;
}

export interface RAGResponse {
  text: string;
  actions: { label: string; kind: "view_property" | "whatsapp" | "check_availability"; propertyId?: number; propertyName?: string }[];
  sessionId: string;
}

export function processQuery(userMessage: string, sessionId?: string): RAGResponse {
  const session = getOrCreateSession(sessionId || crypto.randomUUID?.() || `session_${Date.now()}`);
  addMessage(session.sessionId, "user", userMessage);
  const intent = classifyIntent(userMessage);
  const actions: RAGResponse["actions"] = [];
  const filter = extractPropertyFilters(userMessage);
  if (filter) updatePreferences(session.sessionId, filter as any);
  const ref = detectPropertyReference(userMessage, session.sessionId);
  if (ref.propertyName) {
    updateSession(session.sessionId, { currentPropertyName: ref.propertyName, currentPropertyId: ref.propertyId });
  }
  if (intent.extracted.propertyName) {
    const prop = getPropertyByName(intent.extracted.propertyName);
    if (prop) {
      updateSession(session.sessionId, { currentPropertyName: prop.name, currentPropertyId: prop.id });
    }
  }

  let answer = "";

  switch (intent.intent) {
    case "general_greeting":
      answer = "👋 **Hello! I'm Diani AI Concierge.**\n\nI can help you with:\n• Finding the perfect accommodation 🏡\n• Planning your Diani itinerary 🌴\n• Booking activities & excursions 🐬\n• Arranging airport/SGR transfers 🚗\n• Answering questions about Diani Beach\n\nHow can I assist you today?";
      break;

    case "general_help":
      answer = "🤖 **I'm your Diani AI Concierge!**\n\nI have knowledge about all our properties, hotels, services, nearby attractions, and Diani Beach in general. Here's what I can do:\n\n**🏡 Accommodation**\n• Find villas, cottages, apartments by budget, guests, or amenities\n• Provide property details, pricing, and availability\n• Start a booking request\n\n**🌴 Trip Planning**\n• Create custom itineraries for any duration\n• Recommend activities based on your interests\n• Suggest the best time to visit\n\n**🚗 Services**\n• Airport & SGR transfers\n• Safari bookings (Tsavo, Shimba Hills, Maasai Mara)\n• Excursions (dhow trips, snorkeling, kitesurfing)\n• Vehicle rentals\n\n**📞 Contact**\n• WhatsApp: +254 792 850 349\n• Email: info@mumsbackpackers.com\n\nJust ask me anything about Diani!";
      break;

    case "find_accommodation":
    case "recommend_property":
      answer = recommendProperties(filter);
      for (const p of PROPERTIES.slice(0, 3)) {
        actions.push({ label: `View ${p.name}`, kind: "view_property", propertyId: p.id, propertyName: p.name });
      }
      actions.push({ label: "View All Properties", kind: "view_property", propertyName: "All" });
      if (intent.intent === "find_accommodation") {
        updateSession(session.sessionId, { bookingIntent: true });
      }
      break;

    case "check_availability":
      answer = "Let me check availability for you!\n\nI can help with that. Please note that real-time availability requires checking with our concierge team.\n\n**Quick options:**\n• Tap 'Check Availability' below for any property\n• Contact us on WhatsApp for instant confirmation\n• Use the booking form on our website";
      for (const p of PROPERTIES.slice(0, 3)) {
        actions.push({ label: `Check ${p.name}`, kind: "check_availability", propertyId: p.id, propertyName: p.name });
      }
      actions.push({ label: "Chat on WhatsApp", kind: "whatsapp" });
      updateSession(session.sessionId, { bookingIntent: true });
      break;

    case "plan_trip":
      answer = generateItinerary(userMessage);
      actions.push({ label: "View Accommodations", kind: "view_property", propertyName: "All" });
      actions.push({ label: "Book Activities", kind: "whatsapp" });
      break;

    case "ask_safari":
      answer = "🦁 **Wildlife Safaris from Diani**\n\nWe offer incredible safari experiences from Diani Beach:\n\n**Tsavo East** — Land of Red Elephants\n• Day trip or overnight\n• See elephants, lions, giraffes\n• From Diani: 2-3 hour drive\n\n**Shimba Hills Reserve** — Day Trip\n• Only 35 minutes from Diani\n• Elephants, sable antelopes, rainforest\n\n**Tsavo West & Mzima Springs**\n• See hippos, crocodiles, springs\n• Overnight packages available\n\n**Maasai Mara** — Fly-in Safari\n• Requires a flight from Nairobi\n• 3+ day packages\n\nAll safaris include 4x4 vehicles, KWS-certified guides, and pickup from your Diani accommodation.\n\nContact us for custom quotes!";
      actions.push({ label: "Inquire About Safari", kind: "whatsapp" });
      break;

    case "ask_excursions":
      answer = "🚣 **Local Excursions in Diani**\n\n**Ocean & Beach Activities:**\n• **Wasini Island Dhow Safari** — Full day dolphin watching, snorkeling, seafood lunch on the sandbank\n• **Robinson Island Sandbank** — Boat trip to pristine sandbanks\n• **Sunset Dhow Cruise** — Champagne on the Indian Ocean\n• **Kitesurfing Lessons** — Diani is world-famous for kitesurfing\n• **Jet Ski & Watersports** — Thrilling rides on the ocean\n\n**Cultural Experiences:**\n• **Kaya Kinondo Sacred Forest** — Guided walk through ancient forest\n• **Diani Beach Market** — Local crafts and souvenirs\n\n**Adventure:**\n• **Quad Biking** — Beach trails and village rides\n• **Scuba Diving** — Coral reefs and marine life\n\nAll excursions include round-trip transport from your accommodation!";
      actions.push({ label: "Book an Excursion", kind: "whatsapp" });
      break;

    case "ask_transport":
      answer = "🚗 **Transport Services in Diani**\n\n**Airport Transfers:**\n• Executive Sedan (up to 3 pax) — from $85\n• Luxury Multi-Van (up to 7 pax) — from $140\n• 4x4 Safari Cruiser (up to 6 pax) — from $195\n• Flight tracking included, 24/7 support\n\n**SGR Train Transfers:**\n• Pickup from Miritini Station, Mombasa\n• Match train schedules (Morning/Afternoon/Night)\n• Dongo Kundu bypass avoids Likoni ferry\n\n**Vehicle Rentals (Self-Drive):**\n• Sedan Car — KES 6,500/day\n• SUV/4x4 — KES 9,800/day\n• Standard Motorbike — KES 3,200/day\n• Sport Motorbike — KES 3,800/day";
      actions.push({ label: "Book a Transfer", kind: "whatsapp" });
      break;

    case "ask_contact":
      answer = "📞 **Contact Mum's Backpackers Diani Concierge**\n\n**Phone/WhatsApp:** +254 792 850 349\n**Email:** info@mumsbackpackers.com\n**Location:** Diani Beach Road, Kenya\n\n**Reservations:**\n• Phone: +254 723 470 690\n• Email: reservations@monikasafaris.com\n\n**Office Hours:** 24/7 Concierge Support\n\nWe're here to help!";
      actions.push({ label: "Chat on WhatsApp", kind: "whatsapp" });
      break;

    case "ask_about_area":
      {
        const areaResults = search(userMessage, 3);
        if (areaResults.length > 0) {
          answer = buildAnswerFromResults(areaResults, userMessage);
        } else {
          answer = "Diani Beach is a stunning 17km stretch of white sand on Kenya's south coast. Here are some highlights:\n\n**Nearby Attractions:**\n• Colobus Conservation (10 min)\n• Kongo Mosque (8 min)\n• Diani Shopping Centre (5 min)\n• Shimba Hills Reserve (35 min)\n• Ukunda Airstrip (10 min)\n• Ali Barbour's Cave Restaurant\n\nActivities include snorkeling, kite surfing, dhow cruises, and day trips to Wasini Island.";
        }
        actions.push({ label: "View Nearby Attractions", kind: "view_property", propertyName: "Nearby" });
        actions.push({ label: "View Map", kind: "view_property", propertyName: "Map" });
      }
      break;

    case "ask_pricing":
      {
        const priceResults = search(userMessage, 3);
        answer = buildAnswerFromResults(priceResults, userMessage);
        actions.push({ label: "View All Properties", kind: "view_property", propertyName: "All" });
      }
      break;

    case "ask_faq":
      {
        const faqResults = search(userMessage, 3);
        if (faqResults.length > 0) {
          answer = buildAnswerFromResults(faqResults, userMessage);
        } else {
          answer = "Here are some frequently asked questions about Diani:\n\n• **Best time to visit:** December-March and July-October (dry seasons)\n• **Currency:** Kenyan Shilling (KES), USD accepted at hotels\n• **Language:** English, Swahili, German widely spoken\n• **Getting there:** Fly to Mombasa (MBA) or Ukunda (UKA), or take SGR train to Miritini\n• **Water:** Bottled water recommended\n• **Safety:** Diani is very safe for tourists";
        }
      }
      break;

    case "ask_about_property":
    case "ask_about_service":
    case "unknown":
    default:
      {
        const results = search(userMessage, 3);
        if (results.length > 0) {
          answer = buildAnswerFromResults(results, userMessage);
        } else {
          answer = "I'm not sure I have the answer to that. Could you try rephrasing?\n\nYou can also:\n• Browse our properties at /stay\n• Check our services pages\n• Contact us on WhatsApp at +254 792 850 349\n\nI'm here to help with anything about Diani Beach!";
        }
      }
      break;
  }

  addMessage(session.sessionId, "assistant", answer);
  return { text: answer, actions, sessionId: session.sessionId };
}

