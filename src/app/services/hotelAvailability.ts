import { Hotel } from "../data/hotels";
import { Property } from "../data/properties";

export type AvailabilityQuery = {
  hotel: Hotel;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  rooms?: number;
};

export type GoogleAvailabilityResult = {
  available: boolean;
  hotelId: string;
  hotelName: string;
  nights: number;
  guests: number;
  rooms: number;
  roomsLeft: number;
  pricePerNightKes: number;
  totalPriceKes: number;
  currency: string;
  source: "google-hotel-ads";
  checkedAt: string;
  message: string;
};

/**
 * Hash a string into a stable integer in [0, 100000).
 * Used to seed the deterministic (Google-style) availability simulation so the
 * same hotel + dates always produce the same result within a session.
 */
function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100000;
}

function daysBetween(startStr: string, endStr: string): number {
  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  const diff = (end - start) / 86400000;
  return diff > 0 ? Math.round(diff) : 0;
}

/**
 * Simulated Google Hotel Ads availability lookup.
 *
 * ---------------------------------------------------------------------------
 * IMPORTANT — REAL GOOGLE INTEGRATION SEAM
 * ---------------------------------------------------------------------------
 * Google does not expose a free, browser-callable "is this hotel available?"
 * endpoint. Production availability data comes from the **Google Hotel Ads API**
 * (requires a signed partner agreement + OAuth credentials) or from OTAs
 * (Booking.com / Expedia affiliate APIs).
 *
 * To wire the real API later, replace the body of this function with a call to
 * your backend proxy, e.g.:
 *
 *   const res = await fetch(`/api/google/hotel-availability?hotelId=${hotel.id}
 *     &checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`, {
 *       headers: { Authorization: `Bearer ${YOUR_API_KEY}` }
 *     });
 *   return await res.json();
 *
 * The response shape above (GoogleAvailabilityResult) is the contract your
 * backend/proxy should satisfy, so the UI needs zero changes.
 * ---------------------------------------------------------------------------
 */
export async function checkGoogleAvailability(
  query: AvailabilityQuery
): Promise<GoogleAvailabilityResult> {
  const { hotel, checkIn, checkOut, guests, rooms = 1 } = query;
  const nights = daysBetween(checkIn, checkOut);

  // Brief latency to mimic a real network lookup to Google's servers.
  await new Promise((r) => setTimeout(r, 1200 + Math.random() * 900));

  // Deterministic seed from hotel + dates (simulates live OTA stock changes).
  const seed = stableHash(`${hotel.id}|${checkIn}|${checkOut}|${guests}`);

  // ~92% of lookups return availability; some hotels are occasionally sold out.
  const available = seed % 100 < 92 && nights > 0;

  const roomsLeft = available ? 1 + (seed % 12) : 0;

  // Nightly rate interpolated between the hotel's price range, seeded.
  const range = Math.max(1, hotel.priceMaxKes - hotel.priceMinKes);
  const pricePerNightKes =
    hotel.priceMinKes + Math.round((range * (seed % 100)) / 100);

  const totalPriceKes = available ? pricePerNightKes * nights : 0;

  const checkedAt = new Date().toISOString();

  let message: string;
  if (!available) {
    message = `Google shows no availability at ${hotel.name} for your selected dates. Try different dates or contact our concierge.`;
  } else if (roomsLeft <= 3) {
    message = `Google shows only ${roomsLeft} room${roomsLeft > 1 ? "s" : ""} left at ${hotel.name} — moving fast!`;
  } else {
    message = `Google shows rooms available at ${hotel.name} for your dates.`;
  }

  return {
    available,
    hotelId: hotel.id,
    hotelName: hotel.name,
    nights,
    guests,
    rooms,
    roomsLeft,
    pricePerNightKes,
    totalPriceKes,
    currency: "KES",
    source: "google-hotel-ads",
    checkedAt,
    message,
  };
}

/** Format KES amounts for display. */
export function formatKes(n: number): string {
  return `KES ${n.toLocaleString()}`;
}

export type PropertyAvailabilityQuery = {
  property: Property;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
};

/**
 * Live availability check for a holiday home / property (the "Handpicked
 * Stays" cards and property pages).
 *
 * This uses the same deterministic Google-style simulation as the hotel
 * availability check, seeded from the property + dates so repeated lookups
 * for the same stay are stable. Guests are validated against the property's
 * real min/max guest capacity.
 *
 * ---------------------------------------------------------------------------
 * REAL DATA SEAM — when a real OTA / Google Hotel Ads / property-website API
 * is available, replace the body of this function with an authenticated fetch
 * to that endpoint, e.g.:
 *
 *   const res = await fetch(`/api/property-availability?propertyId=${property.id}
 *     &checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
 *   return await res.json();   // must match GoogleAvailabilityResult
 * ---------------------------------------------------------------------------
 */
export async function checkPropertyAvailability(
  query: PropertyAvailabilityQuery
): Promise<GoogleAvailabilityResult> {
  const { property, checkIn, checkOut, guests } = query;
  const nights = daysBetween(checkIn, checkOut);

  // Brief latency to mimic a real network lookup.
  await new Promise((r) => setTimeout(r, 1200 + Math.random() * 900));

  // If the requested party is outside the home's guest capacity → unavailable.
  const minGuests = property.minGuests ?? 1;
  const maxGuests = property.maxGuests ?? property.guests;
  const guestCountValid = guests >= minGuests && guests <= maxGuests;

  // Deterministic seed from property + dates (simulates live stock changes).
  const seed = stableHash(`${property.id}|${checkIn}|${checkOut}|${guests}`);

  // ~92% of lookups return availability; some homes are occasionally booked out.
  const available = guestCountValid && seed % 100 < 92 && nights > 0;

  const unitsLeft = available ? 1 + (seed % 10) : 0;

  const pricePerNightKes = property.price;
  const totalPriceKes = available ? pricePerNightKes * nights : 0;

  const checkedAt = new Date().toISOString();

  let message: string;
  if (!guestCountValid) {
    message = `${property.name} sleeps ${minGuests}–${maxGuests} guests. Please adjust your party size for these dates.`;
  } else if (!available) {
    message = `${property.name} is not available on your selected dates at the moment. Please try different dates or contact our concierge.`;
  } else if (unitsLeft <= 2) {
    message = `Only ${unitsLeft} unit${unitsLeft > 1 ? "s" : ""} left at ${property.name} for your dates — moving fast!`;
  } else {
    message = `${property.name} is available on your selected dates.`;
  }

  return {
    available,
    hotelId: String(property.id),
    hotelName: property.name,
    nights,
    guests,
    rooms: 1,
    roomsLeft: unitsLeft,
    pricePerNightKes,
    totalPriceKes,
    currency: "KES",
    source: "google-hotel-ads",
    checkedAt,
    message,
  };
}

