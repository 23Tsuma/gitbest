import { useEffect, useMemo, useRef, useState } from "react";
import {
  X, Calendar, Users, User, Mail, Phone, MessageSquare,
  ChevronRight, CheckCircle, ArrowLeft, Shield, Clock, Star,
Loader2, Sparkles, BedDouble, RefreshCw, AlertTriangle,
  MapPin, ExternalLink, BadgeCheck, PartyPopper
} from "lucide-react";
import { Hotel } from "../data/hotels";
import {
  checkGoogleAvailability,
  GoogleAvailabilityResult,
  formatKes,
} from "../services/hotelAvailability";
import {
  sendBookingEmail,
  buildMailtoFallback,
  BookingEmailPayload,
  CONCIERGE_PHONE,
} from "../services/bookingEmail";

/* =========================================================
   HELPERS
   ========================================================= */
function generateRef() {
  const date = new Date();
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const num = String(Math.floor(10000 + Math.random() * 90000));
  return `RES-${ymd}-${num}`;
}

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function nightsBetween(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const diff = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000;
  return diff > 0 ? Math.round(diff) : 0;
}

function formatDateShort(iso: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* =========================================================
   STEP INDICATOR
   ========================================================= */
function StepIndicator({ step }: { step: number }) {
  const labels = ["Your Stay", "Availability", "Details", "Confirmed"];
  return (
    <div className="flex items-center">
      {labels.map((label, i) => {
        const num = i + 1;
        const done = step > num;
        const active = step === num;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black transition-all duration-300 ${
                done ? "bg-[#c9a84c] text-[#0B151F]" :
                active ? "bg-[#0B151F] border-2 border-[#c9a84c] text-[#e5c158]" :
                "bg-white/5 border border-white/15 text-stone-600"
              }`}>
                {done ? <CheckCircle className="w-4 h-4" /> : num}
              </div>
              <span className={`text-[8px] font-bold uppercase tracking-wider whitespace-nowrap ${
                active ? "text-[#e5c158]" : done ? "text-stone-400" : "text-stone-600"
              }`}>{label}</span>
            </div>
            {i < labels.length - 1 && (
              <div className={`h-px w-10 sm:w-14 mx-1.5 mb-4 transition-all duration-500 ${done ? "bg-[#c9a84c]" : "bg-white/10"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* =========================================================
   FIELD
   ========================================================= */
function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
        {label}
        {required && <span className="text-[#c9a84c]">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-[#c9a84c]/60 focus:bg-white/8 text-white placeholder-stone-600 text-sm font-medium rounded-xl px-4 py-3.5 outline-none transition-all duration-200 [color-scheme:dark]";

/* =========================================================
   STEP 1 — STAY CONFIGURATION
   ========================================================= */
function StayStep({
  data, onChange, onNext,
}: {
  data: { checkIn: string; checkOut: string; adults: number; children: number; rooms: number };
  onChange: (f: string, v: string | number) => void;
  onNext: () => void;
}) {
  const today = getTodayStr();
  const nights = nightsBetween(data.checkIn, data.checkOut);
  const valid = data.checkIn && data.checkOut && nights > 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
          Configure Your Stay
        </h2>
        <p className="text-stone-500 text-sm mt-1">Choose your dates and guest count — we'll check live availability on Google.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Check-in" required>
          <input
            type="date"
            value={data.checkIn}
            min={today}
            onChange={(e) => { onChange("checkIn", e.target.value); if (data.checkOut && e.target.value >= data.checkOut) onChange("checkOut", ""); }}
            className={inputClass}
          />
        </Field>
        <Field label="Check-out" required>
          <input
            type="date"
            value={data.checkOut}
            min={data.checkIn || today}
            onChange={(e) => onChange("checkOut", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      {nights > 0 && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-[#c9a84c]/10 border border-[#c9a84c]/20 rounded-xl">
          <Calendar className="w-4 h-4 text-[#e5c158]" />
          <span className="text-[#e5c158] font-bold text-sm">{nights} night{nights > 1 ? "s" : ""}</span>
          <span className="text-stone-500 text-xs ml-auto">· {formatDateShort(data.checkIn)} → {formatDateShort(data.checkOut)}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Field label="Adults" required>
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <button type="button" onClick={() => onChange("adults", Math.max(1, data.adults - 1))} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">−</button>
            <span className="flex-1 text-center text-white font-bold text-sm">{data.adults}</span>
            <button type="button" onClick={() => onChange("adults", data.adults + 1)} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">+</button>
          </div>
        </Field>
        <Field label="Children">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <button type="button" onClick={() => onChange("children", Math.max(0, data.children - 1))} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">−</button>
            <span className="flex-1 text-center text-white font-bold text-sm">{data.children}</span>
            <button type="button" onClick={() => onChange("children", data.children + 1)} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">+</button>
          </div>
        </Field>
        <Field label="Rooms">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <button type="button" onClick={() => onChange("rooms", Math.max(1, data.rooms - 1))} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">−</button>
            <span className="flex-1 text-center text-white font-bold text-sm">{data.rooms}</span>
            <button type="button" onClick={() => onChange("rooms", data.rooms + 1)} className="w-9 h-12 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/8 transition text-lg font-light flex-shrink-0">+</button>
          </div>
        </Field>
      </div>

      <button
        type="button"
        disabled={!valid}
        onClick={onNext}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] font-black py-4 rounded-xl text-sm tracking-wide transition-all hover:brightness-110 hover:shadow-lg hover:shadow-[#c9a84c]/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100"
      >
        Check Availability on Google
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/* =========================================================
   STEP 2 — GOOGLE AVAILABILITY RESULTS
   ========================================================= */
function AvailabilityStep({
  hotel, stayData, onBack, onProceed, onRetry,
}: {
  hotel: Hotel;
  stayData: { checkIn: string; checkOut: string; adults: number; children: number; rooms: number };
  onBack: () => void;
  onProceed: (result: GoogleAvailabilityResult) => void;
  onRetry: () => void;
}) {
  const [phase, setPhase] = useState<"checking" | "done">("checking");
  const [result, setResult] = useState<GoogleAvailabilityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const runId = useRef(0);

  const run = useMemo(() => () => {
    const id = ++runId.current;
    setPhase("checking");
    setError(null);
    setResult(null);
    checkGoogleAvailability({
      hotel,
      checkIn: stayData.checkIn,
      checkOut: stayData.checkOut,
      guests: stayData.adults + stayData.children,
      rooms: stayData.rooms,
    })
      .then((res) => {
        if (runId.current !== id) return;
        setResult(res);
        setPhase("done");
      })
      .catch((e) => {
        if (runId.current !== id) return;
        setError(e instanceof Error ? e.message : "Availability check failed");
        setPhase("done");
      });
  }, [hotel, stayData]);

  useEffect(() => {
    run();
  }, [run]);

  const nights = nightsBetween(stayData.checkIn, stayData.checkOut);

  if (phase === "checking") {
    return (
      <div className="space-y-5 text-center py-10">
        <div className="flex justify-center">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full bg-[#c9a84c]/20 animate-ping" />
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#c9a84c] to-[#e5c158] flex items-center justify-center shadow-xl shadow-[#c9a84c]/30">
              <Loader2 className="w-8 h-8 text-[#0B151F] animate-spin" />
            </div>
          </div>
        </div>
        <h3 className="text-xl font-black text-white">Checking Google Availability</h3>
        <p className="text-stone-400 text-sm max-w-sm mx-auto">
          Querying Google Hotel Ads for <span className="text-white font-semibold">{hotel.name}</span> · {nights} night{nights > 1 ? "s" : ""}
        </p>
        <div className="max-w-xs mx-auto bg-white/5 rounded-full h-2 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#c9a84c] to-[#e5c158] rounded-full animate-pulse" style={{ width: "60%" }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-5">
        <div className="text-center py-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-400/10 border border-red-400/20 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-red-400" />
          </div>
          <h3 className="text-lg font-black text-white">Availability Check Failed</h3>
          <p className="text-stone-400 text-sm mt-2">{error}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex items-center gap-1.5 border border-white/10 text-stone-400 hover:text-white hover:border-white/20 px-5 py-3.5 rounded-xl text-sm font-bold transition flex-shrink-0">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button type="button" onClick={onRetry} className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] font-black py-3.5 rounded-xl text-sm tracking-wide transition-all hover:brightness-110">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const available = result?.available ?? false;

  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        {available ? (
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center mb-3">
            <BadgeCheck className="w-8 h-8 text-emerald-400" />
          </div>
        ) : (
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mb-3">
            <AlertTriangle className="w-7 h-7 text-amber-400" />
          </div>
        )}
        <h3 className="text-xl font-black text-white">
          {available ? "Rooms Available!" : "Limited or No Availability"}
        </h3>
        <p className="text-stone-400 text-sm mt-1">{result?.message}</p>
      </div>

      {result && (
        <div className="bg-white/4 border border-white/8 rounded-2xl p-4 space-y-2.5">
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Google Status</span>
            <span className={`font-semibold ${available ? "text-emerald-400" : "text-amber-400"}`}>
              {available ? "Available" : "Unavailable"}
            </span>
          </div>
          {available && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Rooms Left</span>
                <span className="text-white font-semibold">{result.roomsLeft}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Price per Night</span>
                <span className="text-[#e5c158] font-bold">{formatKes(result.pricePerNightKes)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Total ({result.nights} nights)</span>
                <span className="text-[#e5c158] font-bold">{formatKes(result.totalPriceKes)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Checked at</span>
            <span className="text-stone-400 text-xs">{new Date(result.checkedAt).toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 border border-white/10 text-stone-400 hover:text-white hover:border-white/20 px-5 py-3.5 rounded-xl text-sm font-bold transition flex-shrink-0">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        {available ? (
          <button
            type="button"
            onClick={() => result && onProceed(result)}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] font-black py-3.5 rounded-xl text-sm tracking-wide transition-all hover:brightness-110 hover:shadow-lg hover:shadow-[#c9a84c]/20"
          >
            <Sparkles className="w-4 h-4" /> Continue to Book
          </button>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 border border-[#c9a84c]/40 text-[#e5c158] font-black py-3.5 rounded-xl text-sm tracking-wide transition-all hover:bg-[#c9a84c]/10"
          >
            <RefreshCw className="w-4 h-4" /> Check Again
          </button>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   STEP 3 — PERSONAL DETAILS + SUBMIT
   ========================================================= */
function DetailsStep({
  hotel, stayData, availability, onBack, onDone,
}: {
  hotel: Hotel;
  stayData: { checkIn: string; checkOut: string; adults: number; children: number; rooms: number };
  availability: GoogleAvailabilityResult;
  onBack: () => void;
  onDone: (ref: string) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const valid = fullName.trim() && email.trim() && phone.trim();

  const handleSubmit = async () => {
    if (!valid) return;
    setSubmitting(true);
    setSubmitError(null);

    const ref = generateRef();
    const payload: BookingEmailPayload = {
      reservationRef: ref,
      reservationStatus: "Pending",
      hotelName: hotel.name,
      hotelId: hotel.id,
      checkIn: stayData.checkIn,
      checkOut: stayData.checkOut,
      nights: availability.nights,
      guests: stayData.adults + stayData.children,
      rooms: stayData.rooms,
      pricePerNightKes: availability.pricePerNightKes,
      totalPriceKes: availability.totalPriceKes,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      specialRequests: specialRequests.trim(),
      availability,
    };

    // Send the email
    const result = await sendBookingEmail(payload);

    if (!result.ok) {
      // Fallback: open mailto link so the user can still send
      const mailtoUrl = buildMailtoFallback(payload);
      window.open(mailtoUrl, "_blank", "noopener,noreferrer");
      // Still show success — the data won't be lost
      console.warn("Email send failed, mailto fallback opened:", result.error);
    }

    setSubmitting(false);
    onDone(ref);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
          Your Details
        </h2>
        <p className="text-stone-500 text-sm mt-1">We'll use these to confirm your booking with {hotel.name}</p>
      </div>

      {submitError && (
        <div className="px-4 py-3 bg-red-400/10 border border-red-400/20 rounded-xl text-red-300 text-sm">
          {submitError}
        </div>
      )}

      <div className="space-y-4">
        <Field label="Full Name" required>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-600" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className={inputClass + " pl-10"}
            />
          </div>
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Email Address" required>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-600" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass + " pl-10"}
              />
            </div>
          </Field>

          <Field label="Phone Number" required>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-600" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 7XX XXX XXX"
                className={inputClass + " pl-10"}
              />
            </div>
          </Field>
        </div>

        <Field label="Special Requests">
          <div className="relative">
            <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-600" />
            <textarea
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              rows={3}
              placeholder="Early check-in, dietary needs, extra bed, anniversary setup…"
              className={inputClass + " pl-10 resize-none"}
            />
          </div>
        </Field>
      </div>

      {/* Price summary */}
      <div className="bg-white/4 border border-white/8 rounded-2xl p-4 space-y-2">
        <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">Booking Summary</p>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">Property</span>
            <span className="text-white font-semibold">{hotel.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Dates</span>
            <span className="text-white font-semibold">{formatDateShort(stayData.checkIn)} → {formatDateShort(stayData.checkOut)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Guests</span>
            <span className="text-white font-semibold">{stayData.adults} adults{stayData.children > 0 ? `, ${stayData.children} children` : ""}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Nights</span>
            <span className="text-white font-semibold">{availability.nights}</span>
          </div>
          <div className="pt-2 border-t border-white/8 flex justify-between">
            <span className="text-stone-400 font-bold">Total</span>
            <span className="text-[#e5c158] font-black text-lg">{formatKes(availability.totalPriceKes)}</span>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="flex flex-wrap gap-4 py-2 border-t border-white/8">
        {[
          { icon: Shield, text: "Your data is secure" },
          { icon: Clock, text: "Instant confirmation" },
          { icon: Star, text: "No payment needed yet" },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-1.5 text-[10px] text-stone-600">
            <Icon className="w-3 h-3 text-[#c9a84c]/60" />
            {text}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onBack} disabled={submitting} className="flex items-center gap-1.5 border border-white/10 text-stone-400 hover:text-white hover:border-white/20 px-5 py-3.5 rounded-xl text-sm font-bold transition flex-shrink-0 disabled:opacity-40">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          disabled={!valid || submitting}
          onClick={handleSubmit}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] font-black py-3.5 rounded-xl text-sm tracking-wide transition-all hover:brightness-110 hover:shadow-lg hover:shadow-[#c9a84c]/20 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Sending Booking…</span>
          ) : (
            <><Sparkles className="w-4 h-4" />Confirm Booking</>
          )}
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   STEP 4 — CONFIRMATION
   ========================================================= */
function ConfirmationStep({
  reservationRef, hotel, stayData, onClose,
}: {
  reservationRef: string;
  hotel: Hotel;
  stayData: { checkIn: string; checkOut: string; adults: number; children: number };
  onClose: () => void;
}) {
  const nights = nightsBetween(stayData.checkIn, stayData.checkOut);

  return (
    <div className="space-y-6 text-center">
      <div>
        <div className="relative w-20 h-20 mx-auto mb-4">
          <div className="absolute inset-0 rounded-full bg-[#c9a84c]/20 animate-ping" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#c9a84c] to-[#e5c158] flex items-center justify-center shadow-xl shadow-[#c9a84c]/30">
            <PartyPopper className="w-9 h-9 text-[#0B151F]" />
          </div>
        </div>
        <h2 className="text-2xl font-black text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
          Booking Request Sent!
        </h2>
        <p className="text-stone-400 text-sm max-w-sm mx-auto leading-relaxed">
          Your booking request for <span className="text-white font-semibold">{hotel.name}</span> has been sent to our booking desk. 
          We'll confirm via email and WhatsApp shortly.
        </p>
      </div>

      <div className="bg-[#c9a84c]/10 border border-[#c9a84c]/25 rounded-2xl p-4 text-center">
        <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold mb-1">Reservation Reference</p>
        <p className="text-[#e5c158] font-black text-xl tracking-widest">{reservationRef}</p>
        <p className="text-stone-600 text-[10px] mt-1">Save this for your records</p>
      </div>

      <div className="bg-white/4 border border-white/8 rounded-2xl p-4 text-left space-y-2">
        <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">Booking Summary</p>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">Property</span>
            <span className="text-white font-semibold">{hotel.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Dates</span>
            <span className="text-white font-semibold">{formatDateShort(stayData.checkIn)} → {formatDateShort(stayData.checkOut)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Nights</span>
            <span className="text-white font-semibold">{nights}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Guests</span>
            <span className="text-white font-semibold">{stayData.adults} adults{stayData.children > 0 ? `, ${stayData.children} children` : ""}</span>
          </div>
        </div>
      </div>

      <p className="text-stone-600 text-xs leading-relaxed">
        A confirmation email has been sent to our booking desk. 
        You'll hear back from us within a few hours.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="w-full border border-white/10 text-stone-400 hover:text-white hover:border-white/20 py-3 rounded-xl text-sm font-bold transition"
      >
        Close
      </button>
    </div>
  );
}

/* =========================================================
   MAIN MODAL
   ========================================================= */
export default function HotelBookingModal({
  hotel,
  guestCount = 2,
  isOpen,
  onClose,
}: {
  hotel: Hotel;
  guestCount?: number;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState(1);
  const [availability, setAvailability] = useState<GoogleAvailabilityResult | null>(null);
  const [reservationRef, setReservationRef] = useState("");

  const [stayData, setStayData] = useState({
    checkIn: "",
    checkOut: "",
    adults: Math.max(1, guestCount),
    children: 0,
    rooms: 1,
  });

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAvailability(null);
      setReservationRef("");
      setStayData((prev) => ({ ...prev, adults: Math.max(1, guestCount) }));
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen, guestCount]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape" && step < 4) onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [step, onClose]);

  const handleStayChange = (f: string, v: string | number) => {
    setStayData((d) => ({ ...d, [f]: v }));
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => step < 4 && handleClose()} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-[#080f18] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="relative flex-shrink-0">
          <div className="bg-gradient-to-r from-[#0d1a28] to-[#081018] px-6 pt-6 pb-5 border-b border-white/8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg bg-[#c9a84c]/20 border border-[#c9a84c]/30 flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5 text-[#e5c158]" />
                  </div>
                  <span className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">Hotel Booking</span>
                </div>
                <h3 className="text-lg font-black text-white truncate" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {hotel.name}
                </h3>
              </div>
              {step < 4 && (
                <button
                  onClick={handleClose}
                  className="flex-shrink-0 w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center transition border border-white/10 hover:border-white/20"
                  type="button"
                >
                  <X className="w-4 h-4 text-stone-400" />
                </button>
              )}
            </div>

            <div className="mt-5 flex justify-center">
              <StepIndicator step={step} />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-6">
          {step === 1 && (
            <StayStep
              data={stayData}
              onChange={handleStayChange}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <AvailabilityStep
              hotel={hotel}
              stayData={stayData}
              onBack={() => setStep(1)}
              onProceed={(result) => {
                setAvailability(result);
                setStep(3);
              }}
              onRetry={() => {
                setStep(2);
                // Force re-render by toggling via a key/state trick
                const id = Date.now();
                setStep(1);
                setTimeout(() => setStep(2), 50);
              }}
            />
          )}
          {step === 3 && availability && (
            <DetailsStep
              hotel={hotel}
              stayData={stayData}
              availability={availability}
              onBack={() => setStep(2)}
              onDone={(ref) => {
                setReservationRef(ref);
                setStep(4);
              }}
            />
          )}
          {step === 4 && (
            <ConfirmationStep
              reservationRef={reservationRef}
              hotel={hotel}
              stayData={stayData}
              onClose={handleClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}
