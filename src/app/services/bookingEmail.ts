import { GoogleAvailabilityResult } from "./hotelAvailability";

export const BOOKING_DESK_EMAIL = "festusleonard996@gmail.com";
export const CONCIERGE_PHONE = "+254792850349";

export type BookingEmailPayload = {
  reservationRef: string;
  reservationStatus: string;
  hotelName: string;
  hotelId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  rooms: number;
  pricePerNightKes: number;
  totalPriceKes: number;
  fullName: string;
  email: string;
  phone: string;
  specialRequests: string;
  availability: GoogleAvailabilityResult;
};

type SendEmailResult = { ok: boolean; error?: string };

function formatKes(n: number): string {
  return `KES ${n.toLocaleString()}`;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export async function sendBookingEmail(payload: BookingEmailPayload): Promise<SendEmailResult> {
  const subject = `Hotel Booking Request - ${payload.hotelName} (${payload.reservationRef})`;
  const body = [
    "NEW HOTEL BOOKING REQUEST",
    "",
    `Reservation Ref:  ${payload.reservationRef}`,
    `Reservation Status: ${payload.reservationStatus}`,
    `Reservation Action Options: Confirmed / Pending / Reservation Not Successful`,
    `Hotel:            ${payload.hotelName} (${payload.hotelId})`,
    `Guest Name:       ${payload.fullName}`,
    `Guest Email:      ${payload.email}`,
    `Guest Phone:      ${payload.phone}`,
    "",
    `Check-in:         ${formatDate(payload.checkIn)}`,
    `Check-out:        ${formatDate(payload.checkOut)}`,
    `Nights:           ${payload.nights}`,
    `Guests:           ${payload.guests}`,
    `Rooms:            ${payload.rooms}`,
    "",
    `Price/Night:      ${formatKes(payload.pricePerNightKes)}`,
    `Total:            ${formatKes(payload.totalPriceKes)}`,
    "",
    `Google Status:    ${payload.availability.available ? "Available" : "Unavailable"}`,
    `Rooms Left:       ${payload.availability.roomsLeft}`,
    `Checked At:       ${payload.availability.checkedAt}`,
    "",
    payload.specialRequests ? `Special Requests:  ${payload.specialRequests}` : "Special Requests:  None",
    "",
    "This booking request was automatically generated from the Kalisana hotels page."
  ].join("\n");

  try {
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        customerName: payload.fullName,
        customerEmail: payload.email,
        customerPhone: payload.phone,
        serviceType: "HOTEL",
        serviceName: payload.hotelName,
        serviceId: payload.hotelId,
        bookingDetails: {
          reservationRef: payload.reservationRef,
          reservationStatus: payload.reservationStatus,
          hotelName: payload.hotelName,
          hotelId: payload.hotelId,
          check_in: payload.checkIn,
          check_out: payload.checkOut,
          nights: payload.nights,
          guests: payload.guests,
          rooms: payload.rooms,
          price_per_night_kes: payload.pricePerNightKes,
          total_price_kes: payload.totalPriceKes,
          specialRequests: payload.specialRequests,
          availability: payload.availability,
        },
        message: body,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      const error = data?.error || `HTTP ${res.status}`;
      return { ok: false, error: error.slice(0, 200) };
    }

    return { ok: true, inquiryNumber: data.inquiryNumber || data.inquiry?.inquiryNumber };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export function buildMailtoFallback(payload: BookingEmailPayload): string {
  const subject = `Hotel Booking Request - ${payload.hotelName} (${payload.reservationRef})`;
  const lines = [
    `Reservation Ref: ${payload.reservationRef}`,
    `Reservation Status: ${payload.reservationStatus}`,
    `Hotel: ${payload.hotelName}`,
    `Guest: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Check-in: ${payload.checkIn}`,
    `Check-out: ${payload.checkOut}`,
    `Nights: ${payload.nights}`,
    `Guests: ${payload.guests}`,
    `Rooms: ${payload.rooms}`,
    `Total: ${formatKes(payload.totalPriceKes)}`,
    payload.specialRequests ? `Special Requests: ${payload.specialRequests}` : ""
  ].filter(Boolean).join("\n");
  return `mailto:${BOOKING_DESK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
}

/* =========================================================
   PROPERTY (HOLIDAY HOME) BOOKING EMAIL
   ========================================================= */

export type PropertyBookingPayload = {
  reservationRef: string;
  reservationStatus: string;
  propertyName: string;
  propertyType: string;
  propertyId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  pricePerNightKes: number;
  totalPriceKes: number;
  fullName: string;
  email: string;
  phone: string;
  specialRequests: string;
  // Optional deposit/payment details
  depositPaid?: boolean;
  depositAmountKes?: number;
  paymentMethod?: string;
};

/**
 * Send a holiday-home ("Handpicked Stays" / property page) booking request to
 * the booking desk via FormSubmit. If this network send fails the caller can
 * fall back to buildPropertyMailtoFallback() so the request is never lost.
 */
export async function sendPropertyBookingEmail(payload: PropertyBookingPayload): Promise<SendEmailResult> {
  const subject = `Property Booking Request - ${payload.propertyName} (${payload.reservationRef})`;
  const body = [
    "NEW PROPERTY BOOKING REQUEST",
    "",
    `Reservation Ref:  ${payload.reservationRef}`,
    `Reservation Status: ${payload.reservationStatus}`,
    `Reservation Action Options: Confirmed / Pending / Reservation Not Successful`,
    `Property:         ${payload.propertyName} (${payload.propertyType}, #${payload.propertyId})`,
    `Guest Name:       ${payload.fullName}`,
    `Guest Email:      ${payload.email}`,
    `Guest Phone:      ${payload.phone}`,
    "",
    `Check-in:         ${formatDate(payload.checkIn)}`,
    `Check-out:        ${formatDate(payload.checkOut)}`,
    `Nights:           ${payload.nights}`,
    `Guests:           ${payload.guests}`,
    "",
    `Price/Night:      ${formatKes(payload.pricePerNightKes)}`,
    `Total:            ${formatKes(payload.totalPriceKes)}`,
    "",
    payload.specialRequests ? `Special Requests:  ${payload.specialRequests}` : "Special Requests:  None",
    payload.depositAmountKes ? `Deposit Paid:      ${payload.depositPaid ? "Yes" : "No"}` : undefined,
    payload.depositAmountKes ? `Deposit Amount:    ${payload.depositAmountKes ? formatKes(payload.depositAmountKes) : "-"}` : undefined,
    payload.paymentMethod ? `Payment Method:    ${payload.paymentMethod}` : undefined,
    "",
    "This booking request was automatically generated from the Kalisana Handpicked Stays / property page."
  ].join("\n");

  try {
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        customerName: payload.fullName,
        customerEmail: payload.email,
        customerPhone: payload.phone,
        serviceType: "HOLIDAY_HOME",
        serviceName: payload.propertyName,
        serviceId: payload.propertyId,
        bookingDetails: {
          reservationRef: payload.reservationRef,
          reservationStatus: payload.reservationStatus,
          propertyName: payload.propertyName,
          propertyType: payload.propertyType,
          propertyId: payload.propertyId,
          check_in: payload.checkIn,
          check_out: payload.checkOut,
          nights: payload.nights,
          guests: payload.guests,
          price_per_night_kes: payload.pricePerNightKes,
          total_price_kes: payload.totalPriceKes,
          specialRequests: payload.specialRequests,
        },
        message: body,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      const error = data?.error || `HTTP ${res.status}`;
      return { ok: false, error: error.slice(0, 200) };
    }

    return { ok: true, inquiryNumber: data.inquiryNumber || data.inquiry?.inquiryNumber };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

/** Build a mailto fallback for a property booking request (used if the network send fails). */
export function buildPropertyMailtoFallback(payload: PropertyBookingPayload): string {
  const subject = `Property Booking Request - ${payload.propertyName} (${payload.reservationRef})`;
  const lines = [
    `Reservation Ref: ${payload.reservationRef}`,
    `Reservation Status: ${payload.reservationStatus}`,
    `Property: ${payload.propertyName} (${payload.propertyType}, #${payload.propertyId})`,
    `Guest: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Check-in: ${payload.checkIn}`,
    `Check-out: ${payload.checkOut}`,
    `Nights: ${payload.nights}`,
    `Guests: ${payload.guests}`,
    `Total: ${formatKes(payload.totalPriceKes)}`,
    payload.specialRequests ? `Special Requests: ${payload.specialRequests}` : ""
  ].filter(Boolean).join("\n");
  return `mailto:${BOOKING_DESK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
}
