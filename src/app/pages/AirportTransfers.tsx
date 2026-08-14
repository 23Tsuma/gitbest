import React, { useState } from "react";
import PageHero from "../components/PageHero";
import { useTranslation } from "react-i18next";
import { 
  PlaneTakeoff, ShieldCheck, Clock, Navigation, Send, Users, 
  MapPin, CheckCircle, Star, Phone, Mail, Car
} from "lucide-react";
import { sendServiceEmail, buildServiceMailtoFallback } from "../services/formEmail";
import bch3 from "../../imports/bch3.png";

// ─── Types ───────────────────────────────────────────────────────────
interface VehicleOption {
  id: string;
  name: string;
  capacity: string;
  price: string;
  description: string;
  icon: React.ReactNode;
  highlighted?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────
export default function AirportTransfers() {
  const { t } = useTranslation();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("luxury-multi-van");

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("selectedVehicle", selectedVehicle);

    const fields: Record<string, string> = {};
    formData.forEach((value, key) => {
      fields[key] = String(value).trim();
    });

    const subject = "Airport Transfer Service Request";
    const result = await sendServiceEmail({ subject, fields });

    if (!result.ok) {
      const mailtoUrl = buildServiceMailtoFallback({ subject, fields });
      window.open(mailtoUrl, "_blank", "noopener,noreferrer");
      setSubmitError(result.error || "Could not send email; opened your mail client instead.");
    }

    setSubmitting(false);
    setFormSubmitted(true);
    form.reset();
    setTimeout(() => setFormSubmitted(false), 4000);
  };

  // ─── Data ────────────────────────────────────────────────────────
  const features = [
    { 
      title: "Pickup Planning", 
      desc: "Flight tracking matches delays.",
      icon: <PlaneTakeoff size={18} className="text-amber-400" />
    },
    { 
      title: "Comfort Options", 
      desc: "Sedans, multi-vans, & 4x4s.",
      icon: <ShieldCheck size={18} className="text-emerald-400" />
    },
    { 
      title: "Local Routing", 
      desc: "Bypass ferry & local queues.",
      icon: <Navigation size={18} className="text-amber-400" />
    },
    { 
      title: "24/7 Support", 
      desc: "Instant concierge dispatch.",
      icon: <Clock size={18} className="text-emerald-400" />
    },
  ];

  const vehicles: VehicleOption[] = [
    {
      id: "executive-sedan",
      name: "Executive Sedan",
      capacity: "Up to 3 passengers",
      price: "From $85",
      description: "Premium sedan with leather interior, perfect for solo travelers or couples.",
      icon: <Car size={20} className="text-amber-400" />,
    },
    {
      id: "luxury-multi-van",
      name: "Luxury Multi-Van",
      capacity: "Up to 7 passengers",
      price: "From $140",
      description: "Spacious van for families or small groups with ample luggage room.",
      icon: <Users size={20} className="text-amber-400" />,
      highlighted: true,
    },
    {
      id: "4x4-safari-cruiser",
      name: "4×4 Safari Cruiser",
      capacity: "Up to 6 passengers",
      price: "From $195",
      description: "Rugged 4×4 for remote lodges and off-road airstrip transfers.",
      icon: <ShieldCheck size={20} className="text-amber-400" />,
    },
  ];

  const testimonials = [
    {
      name: "Sarah & James",
      trip: "Nairobi → Diani Beach",
      quote: "Our driver was waiting with cold towels — seamless after a 14-hour flight.",
      rating: 5,
    },
    {
      name: "The Patterson Family",
      trip: "Mombasa → Watamu",
      quote: "The multi-van fit all six of us plus dive gear. Kids loved the crisp AC!",
      rating: 5,
    },
    {
      name: "Marcus R.",
      trip: "Wilson Airport → Mara",
      quote: "The 4×4 transfer through the bush was an experience in itself.",
      rating: 5,
    },
  ];

  return (
    <div 
      className="min-h-screen text-slate-100 pb-16 bg-cover bg-center bg-no-repeat bg-fixed relative selection:bg-amber-500 selection:text-slate-950"
      style={{ backgroundImage: `url(${bch3})` }}
    >
      {/* ── Background Protective Dark Overlay (Increased Transparency) ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/40 to-slate-950/70 backdrop-blur-[1px] z-10" />

      {/* ── Content Container ────────────────────────────────────────── */}
      <div className="relative z-20">

        {/* HERO SECTION */}
        <PageHero
          eyebrow={<span className="text-amber-500 tracking-[0.3em]">Bespoke Coastal Transfers</span>}
          title={
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent font-light">
              Airport & Airstrip Transfers
            </span>
          }
          accent="gold"
        />

        {/* COMPACT VALUES STRIP */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 mb-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-950/50 border border-white/[0.06] rounded-2xl p-4 backdrop-blur-xl shadow-xl">
            {features.map((feat, i) => (
              <div key={i} className="flex items-start gap-3 p-1">
                <div className="p-1.5 rounded-lg bg-slate-900/60 border border-white/5 shrink-0 mt-0.5">
                  {feat.icon}
                </div>
                <div>
                  <h4 className="text-white font-medium text-xs sm:text-sm tracking-wide">{feat.title}</h4>
                  <p className="text-slate-400 text-[11px] font-light mt-0.5 leading-tight">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MAIN SPLIT LAYOUT CONTAINER */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: VEHICLE SELECTION (5/12 width) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="mb-4">
                <span className="text-amber-400 uppercase tracking-wider text-[10px] font-bold block mb-1">
                  Our Fleet Options
                </span>
                <h2 className="text-2xl font-light text-white tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Select <span className="italic">Transport</span>
                </h2>
              </div>

              <div className="space-y-3.5">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVehicle(v.id)}
                    className={`relative group cursor-pointer rounded-xl p-4 border backdrop-blur-md 
                                transition-all duration-300 flex items-center justify-between shadow-lg ${
                      selectedVehicle === v.id
                        ? "bg-amber-500/[0.08] border-amber-500/50 shadow-[0_10px_25px_-5px_rgba(245,158,11,0.1)]"
                        : "bg-slate-900/40 border-white/[0.05] hover:bg-slate-900/60"
                    }`}
                  >
                    <div className="flex items-center gap-4 pr-4">
                      <div className="w-10 h-10 rounded-lg bg-slate-950/80 border border-white/5 flex items-center justify-center shrink-0">
                        {v.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-white font-medium text-sm tracking-wide">{v.name}</h3>
                          {v.highlighted && (
                            <span className="px-1.5 py-0.5 bg-amber-400 text-slate-950 text-[8px] font-black rounded uppercase tracking-wider scale-90">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 text-[11px] font-light mt-0.5">{v.capacity}</p>
                        <p className="text-slate-400 text-[11px] font-light mt-1 line-clamp-1 leading-snug">{v.description}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-2">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedVehicle === v.id ? "border-amber-400 bg-amber-400" : "border-white/20"
                      }`}>
                        {selectedVehicle === v.id && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                      </div>
                      <span className="text-amber-400 font-bold text-sm tracking-tight">{v.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: BOOKING FORM (7/12 width) */}
            <div className="lg:col-span-7">
              <div className="relative bg-slate-900/40 border border-white/[0.06] rounded-2xl p-5 sm:p-8 backdrop-blur-xl shadow-2xl">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />

                {formSubmitted ? (
                  <div className="text-center py-16">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={24} className="text-emerald-400" />
                    </div>
                    <h3 className="text-white text-lg font-medium mb-1.5">Booking Request Dispatched!</h3>
                    <p className="text-slate-400 text-xs max-w-xs mx-auto font-light">
                      Our concierge desk will verify details and route your confirmation voucher via email within 10 minutes.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <input type="hidden" name="selectedVehicle" value={selectedVehicle} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Full Name</label>
                        <input name="fullName" type="text" required placeholder="Sarah Jenkins" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all" />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Email Address</label>
                        <input name="email" type="email" required placeholder="sarah@example.com" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Phone Number</label>
                        <input name="phone" type="tel" required placeholder="+254 700 000 000" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all" />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Passengers</label>
                        <select name="passengers" required defaultValue="" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 cursor-pointer appearance-none">
                          <option value="" disabled className="bg-slate-950 text-slate-600">Select count</option>
                          <option value="1" className="bg-slate-950">1 passenger</option>
                          <option value="2" className="bg-slate-950">2 passengers</option>
                          <option value="3" className="bg-slate-950">3 passengers</option>
                          <option value="4" className="bg-slate-950">4 passengers</option>
                          <option value="5" className="bg-slate-950">5 passengers</option>
                          <option value="6" className="bg-slate-950">6 passengers</option>
                          <option value="7+" className="bg-slate-950">7+ passengers</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <MapPin size={10} className="text-amber-400" /> Pickup Hub
                        </label>
                        <input name="pickupHub" type="text" required placeholder="e.g. Moi Int Airport" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all" />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <MapPin size={10} className="text-amber-400" /> Drop-off Sanctuary
                        </label>
                        <input name="dropoffSanctuary" type="text" required placeholder="Resort or Villa name" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Arrival Date</label>
                        <input name="arrivalDate" type="date" required className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs [color-scheme:dark] focus:outline-none focus:border-amber-500/40" />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Flight Number</label>
                        <input name="flightNumber" type="text" placeholder="e.g. KQ 602" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 uppercase transition-all" />
                      </div>
                    </div>

                    <button type="submit" className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-[0.15em] py-3.5 rounded-lg transition-all shadow-lg hover:brightness-110 active:scale-[0.99] mt-2">
                      <Send size={12} className="stroke-[2.5]" />
                      Request Secure Transfer
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </section>

        {/* COMPACT REVIEWS & TESTIMONIALS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-slate-900/30 border border-white/[0.04] rounded-xl p-4 backdrop-blur-md flex flex-col justify-between">
                <div>
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: t.rating }).map((_, s) => (
                      <Star key={s} size={11} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <blockquote className="text-slate-300 text-xs font-light leading-relaxed mb-3 italic">
                    "{t.quote}"
                  </blockquote>
                </div>
                <div className="pt-2 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-white font-medium">{t.name}</span>
                  <span className="text-amber-400/80 flex items-center gap-0.5 font-light">
                    <MapPin size={10} /> {t.trip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CUSTOM INQUIRY CTA BANNER */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="relative bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent border border-white/[0.06] rounded-2xl p-6 backdrop-blur-xl md:flex items-center justify-between gap-6 shadow-xl">
            <div className="absolute top-0 left-0 w-full h-0.5 md:w-1 md:h-full bg-gradient-to-r md:bg-gradient-to-b from-amber-400 to-amber-600" />
            <div className="mb-4 md:mb-0 max-w-xl">
              <h3 className="text-xl font-light text-white tracking-wide mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                Need a Custom <span className="italic">Itinerary?</span>
              </h3>
              <p className="text-slate-400 text-xs font-light leading-relaxed">
                Multi-stop coastal journeys or group tracking setups — we layout tailor-made corporate and safari operations.
              </p>
            </div>
            <div className="flex flex-row items-center gap-3 shrink-0">
              <a href="tel:+254700000000" className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-all">
                <Phone size={12} className="text-amber-400" /> Call Desk
              </a>
              <a href="mailto:transfers@example.com" className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-all">
                <Mail size={12} className="text-amber-400" /> Email
              </a>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}