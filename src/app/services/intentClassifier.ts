// ================================================================
// INTENT CLASSIFIER - Detects what the user wants
// ================================================================

export type UserIntent =
  | "find_accommodation"
  | "recommend_property"
  | "check_availability"
  | "plan_trip"
  | "book_service"
  | "ask_about_area"
  | "ask_about_property"
  | "ask_about_service"
  | "ask_transport"
  | "ask_safari"
  | "ask_excursions"
  | "ask_pricing"
  | "ask_contact"
  | "ask_faq"
  | "general_greeting"
  | "general_help"
  | "unknown";

export interface IntentResult {
  intent: UserIntent;
  confidence: number;
  extracted: {
    budget?: { min?: number; max?: number; currency?: string };
    guests?: number;
    dates?: { checkIn?: string; checkOut?: string };
    propertyName?: string;
    location?: string;
    amenities?: string[];
    activity?: string;
    language?: string;
  };
}

// ─── Intent Patterns ────────────────────────────────────────
const INTENT_PATTERNS: { pattern: RegExp; intent: UserIntent }[] = [
  // Accommodation / Booking
  { pattern: /(find|need|looking for|want|show|get)\s.*(accommodation|place|stay|villa|cottage|apartment|resort|room|house)/i, intent: "find_accommodation" },
  { pattern: /(recommend|suggest|best|top|good|nice|great)\s.*(villa|cottage|apartment|resort|hotel|stay|place|accommodation)/i, intent: "recommend_property" },
  { pattern: /(book|reserve|check.*availab|availability|vacancy|free.*room|can.*stay)/i, intent: "check_availability" },
  { pattern: /(how much|cost|price|rate|kes|\$|usd|cheap|expensive|budget|affordable)/i, intent: "ask_pricing" },
  
  // Trip Planning
  { pattern: /(plan|itinerary|schedule|arrange|organize).*(trip|vacation|holiday|travel|visit|day|itinerary)/i, intent: "plan_trip" },
  { pattern: /(what.*do|things.*do|activities|attractions|things.*see|what.*see)/i, intent: "plan_trip" },
  
  // Book Services
  { pattern: /(book|arrange|need|want).*(transfer|airport|pickup|drop.?off|driver)/i, intent: "book_service" },
  { pattern: /(safari|game.*drive|wildlife|tsavo|shimba|maasai.*mara)/i, intent: "ask_safari" },
  { pattern: /(excursion|dhow|snorkel|kite.?surf|diving|boat|trip.*island|wasini)/i, intent: "ask_excursions" },
  { pattern: /(car.*rent|motorbike|vehicle.*rent|self.*drive|rent.*car)/i, intent: "ask_transport" },
  { pattern: /(transfer|transport|how.*get|from.*airport|to.*airport|sgr|train|miritini)/i, intent: "ask_transport" },
  
  // Property-specific
  { pattern: /(tell.*about|what.*is|describe|info.*on|details.*on|more.*about)\s.*(property|villa|cottage|apartment|resort|hotel)/i, intent: "ask_about_property" },
  
  // Area / Nearby
  { pattern: /(nearby|around|close|near|attraction|beach|shopping|restaurant|colobus|mosque)/i, intent: "ask_about_area" },
  { pattern: /(what.*(diani|area|region|coast|kenya)|about.*diani|diani.*beach)/i, intent: "ask_about_area" },
  
  // Contact
  { pattern: /(contact|phone|email|whatsapp|call|reach|message|address|location)/i, intent: "ask_contact" },
  
  // FAQ
  { pattern: /(best.*time|when.*visit|weather|climate|rainy|dry.*season)/i, intent: "ask_faq" },
  { pattern: /(currency|money|payment|credit.*card|mpesa|dollar|shilling)/i, intent: "ask_faq" },
  { pattern: /(water|safe|drink|health|safety|vaccine|visa|passport)/i, intent: "ask_faq" },
  { pattern: /(language|speak|english|swahili|german|french)/i, intent: "ask_faq" },
  { pattern: /(cancel.*booking|cancellation|refund|change.*booking)/i, intent: "ask_faq" },
  { pattern: /(honeymoon|romantic|couple|wedding|anniversary)/i, intent: "plan_trip" },
  { pattern: /(family|kids|children|group|friends|together)/i, intent: "plan_trip" },
  { pattern: /(budget|backpacker|cheap|shoestring|dorm|hostel)/i, intent: "recommend_property" },
  
  // Greetings
  { pattern: /^(hi|hello|hey|greetings|good\s(morning|afternoon|evening)|yo|sup|howdy)/i, intent: "general_greeting" },
  { pattern: /^(thanks|thank you|cheers|appreciate|awesome|great)/i, intent: "general_help" },
  { pattern: /^(help|what can you|how.*works|what.*do|capabilities|features)/i, intent: "general_help" },
];

// ─── Extraction Patterns ──────────────────────────────────
function extractBudget(text: string): { min?: number; max?: number; currency?: string } | undefined {
  const budgetPatterns = [
    // "under KES 5000" or "under $50"
    { pattern: /under\s*(?:kes|ksh|\$|usd)?\s*(\d[\d,]*)/i, field: "max" as const },
    // "over KES 10000" or "min $100"
    { pattern: /(?:over|above|minimum|min|from)\s*(?:kes|ksh|\$|usd)?\s*(\d[\d,]*)/i, field: "min" as const },
    // "KES 5000 to KES 10000" or "$50-$100"
    { pattern: /(?:kes|ksh|\$|usd)?\s*(\d[\d,]*)\s*(?:to|-|–)\s*(?:kes|ksh|\$|usd)?\s*(\d[\d,]*)/i, multi: true as const },
    // Standalone numbers - could be budget
    { pattern: /(?:kes|ksh|\$|usd)\s*(\d[\d,]*)/i, field: "indicator" as const },
  ];

  let result: { min?: number; max?: number; currency?: string } = {};
  const hasCurrency = text.match(/\$|usd/i) ? "USD" : text.match(/(kes|ksh)/i) ? "KES" : undefined;
  if (hasCurrency) result.currency = hasCurrency;

  for (const bp of budgetPatterns) {
    if ("multi" in bp && bp.multi) {
      const m = text.match(bp.pattern);
      if (m && m[1] && m[2]) {
        result.min = parseInt(m[1].replace(/,/g, ""));
        result.max = parseInt(m[2].replace(/,/g, ""));
        break;
      }
    } else if ("field" in bp) {
      const m = text.match(bp.pattern);
      if (m) {
        const val = parseInt(m[1].replace(/,/g, ""));
        if (bp.field === "max") result.max = val;
        else if (bp.field === "min") result.min = val;
        else if (bp.field === "indicator") {
          if (!result.max && !result.min) result.max = val;
        }
      }
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

function extractGuests(text: string): number | undefined {
  const patterns = [
    /(\d+)\s*(?:guest|person|people|adult|traveler|traveller)/i,
    /(?:group|family|for)\s*(?:of\s*)?(\d+)/i,
    /(\d+)\s*(?:of\s*)?(?:us|we|them)/i,
  ];
  
  for (const pat of patterns) {
    const m = text.match(pat);
    if (m) return parseInt(m[1]);
  }
  return undefined;
}

function extractPropertyName(text: string): string | undefined {
  const propertyNames = [
    "Mum's Backpackers", "Apple Mango", "Diani Pearl", "Enzi", "Coral Beach",
    "Flamboyant", "Bahari Dhow", "Soul Breeze"
  ];
  
  for (const name of propertyNames) {
    if (text.toLowerCase().includes(name.toLowerCase())) {
      return name;
    }
  }
  return undefined;
}

function extractAmenities(text: string): string[] {
  const amenityMap: Record<string, string[]> = {
    "pool": ["pool", "swimming", "swim"],
    "beachfront": ["beachfront", "beach", "ocean view", "sea view"],
    "wifi": ["wifi", "internet", "wireless"],
    "ac": ["ac", "air conditioning", "aircon"],
    "garden": ["garden", "yard", "outdoor"],
    "parking": ["parking", "park", "garage"],
    "kitchen": ["kitchen", "cooking", "self-catering"],
    "luxury": ["luxury", "premium", "vip", "exclusive"],
    "budget": ["budget", "cheap", "affordable", "dorm", "hostel"],
  };
  
  const found: string[] = [];
  for (const [amenity, keywords] of Object.entries(amenityMap)) {
    for (const kw of keywords) {
      if (text.toLowerCase().includes(kw)) {
        found.push(amenity);
        break;
      }
    }
  }
  return found;
}

// ─── Main Classifier ──────────────────────────────────────
export function classifyIntent(text: string): IntentResult {
  const lower = text.toLowerCase();
  
  // Check intents
  let bestIntent: UserIntent = "unknown";
  let bestConfidence = 0;
  
  for (const { pattern, intent } of INTENT_PATTERNS) {
    const match = pattern.exec(text);
    if (match) {
      // Longer matches = more confident
      const confidence = Math.min((match[0].length / text.length) * 0.8 + 0.3, 0.95);
      if (confidence > bestConfidence) {
        bestIntent = intent;
        bestConfidence = confidence;
      }
    }
  }
  
  // If no pattern matched but text has content, it's likely a question
  if (bestConfidence < 0.3 && text.length > 5) {
    if (text.includes("?")) {
      bestIntent = "ask_about_property";
      bestConfidence = 0.4;
    } else {
      bestIntent = "unknown";
      bestConfidence = 0.2;
    }
  }
  
  return {
    intent: bestIntent,
    confidence: bestConfidence,
    extracted: {
      budget: extractBudget(text),
      guests: extractGuests(text),
      propertyName: extractPropertyName(text),
      amenities: extractAmenities(text),
    },
  };
}

// ─── Property Recommendation Builder ──────────────────────
export interface PropertyFilter {
  maxPrice?: number;
  minPrice?: number;
  minGuests?: number;
  maxGuests?: number;
  amenities?: string[];
  location?: string;
  type?: string;
}

export function extractPropertyFilters(text: string): PropertyFilter {
  const intent = classifyIntent(text);
  const filter: PropertyFilter = {};
  
  if (intent.extracted.budget) {
    filter.maxPrice = intent.extracted.budget.max;
    filter.minPrice = intent.extracted.budget.min;
  }
  
  if (intent.extracted.guests) {
    filter.minGuests = intent.extracted.guests;
  }
  
  if (intent.extracted.amenities && intent.extracted.amenities.length > 0) {
    filter.amenities = intent.extracted.amenities;
  }
  
  // Type detection
  if (/\b(villa|villas)\b/i.test(text)) filter.type = "Private Villa";
  else if (/\b(cottage|cottages)\b/i.test(text)) filter.type = "Coastal Cottage";
  else if (/\b(apartment|apartments)\b/i.test(text)) filter.type = "Luxury Apartments";
  else if (/\b(resort|resorts)\b/i.test(text)) filter.type = "Resort";
  else if (/\b(hotel|hotels)\b/i.test(text)) filter.type = "Hotel";
  else if (/\b(lodge|lodges)\b/i.test(text)) filter.type = "Lodge";
  else if (/\b(backpacker|hostel|dorm)\b/i.test(text)) filter.type = "Beachside Lodge";
  
  return filter;
}

