import React, { useState, useMemo } from "react";
import PageHero from "../components/PageHero";
import { useTranslation } from "react-i18next";
import bch3 from "../../imports/bch3.png";
import {
  Compass,
  ShieldCheck,
  Ship,
  Palmtree,
  Send,
  Users,
  Calendar,
  Waves,
  CheckCircle,
  MapPin,
} from "lucide-react";
import { sendServiceEmail, buildServiceMailtoFallback } from "../services/formEmail";
import forest2 from "../../imports/forest2.jpg";
import excur from "../../imports/excur.jpg";

export default function Excursions() {
  const { t } = useTranslation();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const fields: Record<string, string> = {};

    formData.forEach((value, key) => {
      fields[key] = String(value).trim();
    });

    const subject = "Excursions Service Request";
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

  const features = useMemo(
    () => [
      {
        title: "Ocean & Beach Days",
        desc: "Private dhow trips to Kisite Marine Park, snorkeling, sandbank picnics, and sunset cruises.",
        icon: <Ship size={18} className="text-amber-400" />,
      },
      {
        title: "Culture & Local Life",
        desc: "Guided historical walks through the Kaya Kinondo Sacred Forest and authentic village visits.",
        icon: <Palmtree size={18} className="text-emerald-400" />,
      },
      {
        title: "Adventure Options",
        desc: "High-intensity jet-skiing, quad biking trails, kitesurfing lessons, or scuba diving expeditions.",
        icon: <Compass size={18} className="text-amber-400" />,
      },
      {
        title: "Concierge Coordination",
        desc: "Fully vetted operators, upfront clear pricing, and seamless round-trip transport logistics.",
        icon: <ShieldCheck size={18} className="text-emerald-400" />,
      },
    ],
    []
  );

  return (
    <div
      className="min-h-screen text-slate-100 pb-20 bg-cover bg-center bg-no-repeat bg-fixed relative selection:bg-amber-500 selection:text-slate-950"
      style={{ backgroundImage: `url(${bch3})`}}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/40 to-slate-950/70 backdrop-blur-[1px] z-10" />

      <div className="relative z-20">
        <PageHero
          eyebrow={<span className="text-amber-500 tracking-[0.3em]">Bespoke Coastal Hospitality</span>}
          title={
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent font-light">
              Local Excursions
            </span>
          }
        
          accent="coral"
        />

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDE: DETAILS & PHOTO GALLERY */}
            <div className="lg:col-span-6 space-y-6">
              <div className="relative bg-slate-900/30 border border-white/[0.06] rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="h-full w-full opacity-70 bg-gradient-to-b from-amber-400/10 via-transparent to-transparent" />
                </div>

                <div className="relative">
                  {/* COHESIVE COASTAL WATER IMAGE */}
<div className="w-full max-w-lg mx-auto rounded-xl overflow-hidden mb-6 relative">
<img
                      src={excur}
                      alt="Diani Ocean Marine Day Trips"
                      className="w-full h-auto object-contain"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-md flex items-center gap-1.5">
                      <Waves size={12} className="text-amber-400" /> Island & Marine Adventures
                    </span>
                  </div>

                  <h2
                    className="text-base sm:text-lg font-light tracking-wide text-white mb-1"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Experience the Vibrant Rhythms of the{" "}
                    <span className="italic font-normal text-emerald-400">South Coast</span>
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed mb-6">
                    Don't just look at the ocean—dive straight in! Our customized itineraries connect you with licensed local guides who know the quietest sandbanks, the best coral fields for spotting sea turtles, and the hidden cultural gems of Kwale County.
                  </p>

                  <div className="h-[1px] w-full bg-gradient-to-r from-white/10 via-white/5 to-transparent mb-6" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {features.map((c) => (
                      <div
                        key={c.title}
                        className="group rounded-xl border border-white/[0.06] bg-slate-950/20 p-4 hover:bg-slate-950/35 hover:border-amber-400/25 hover:shadow-md transition-all duration-300"
                      >
                        <div className="mb-2.5 p-1.5 w-fit rounded-lg bg-slate-900/60 border border-white/5 shadow-sm group-hover:scale-110 transition-transform">
                          {c.icon}
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-white/90">{c.title}</h3>
                        <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">{c.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* WHATSAPP ACTION COMPONENT */}
              <a
                href="https://wa.me/254792850349?text=Hello%20Concierge!%20I%20want%20to%20plan%20some%20boat%20trips%20and%20excursions%20around%20Diani."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl bg-[#0a0f18] text-white shadow-xl hover:brightness-110 active:scale-[0.99] transition-all group border border-white/5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">🚣</span>
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-amber-400">Spontaneous Day Booking?</p>
                    <p className="text-xs text-slate-400 font-light">Want to jump on a glass-bottom boat to the sandbank today? Message us on WhatsApp</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-white group-hover:translate-x-1 transition-transform bg-white/10 px-3 py-1 rounded-lg">
                  Check Slots →
                </span>
              </a>
            </div>

            {/* RIGHT SIDE: BOOKING FORM */}
            <div className="lg:col-span-5">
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
                    <input type="hidden" name="serviceType" value="Excursions Request" />
                    <div className="mb-5">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-emerald-400 font-bold block mb-0.5">
                        Activities Desk
                      </span>
                      <h3 className="text-md font-medium text-white">Reserve an Activity</h3>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Lead Guest Name</label>
                      <input
                        name="leadGuestName"
                        required
                        type="text"
                        placeholder="John Doe"
                        className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Excursion Style</label>
                        <select name="excursionStyle" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 cursor-pointer">
                          <option value="wasini" className="bg-slate-950">
                            Wasini Marine Dhow Safari
                          </option>
                          <option value="sandbank" className="bg-slate-950">
                            Robinson Island Sandbank Boat
                          </option>
                          <option value="watersports" className="bg-slate-950">
                            JetSki & Coral Watersports
                          </option>
                          <option value="cultural" className="bg-slate-950">
                            Kaya Kinondo Cultural Tour
                          </option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Preferred Date</label>
                        <input
                          name="preferredDate"
                          required
                          type="date"
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs [color-scheme:dark] focus:outline-none focus:border-amber-500/40"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Users size={10} /> Participants
                        </label>
                        <input
                          name="participants"
                          required
                          type="number"
                          min={1}
                          defaultValue={2}
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Calendar size={10} /> Time Slot
                        </label>
                        <select name="timeSlot" className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 cursor-pointer">
                          <option value="morning" className="bg-slate-950">
                            Morning Departure (08:00 AM)
                          </option>
                          <option value="afternoon" className="bg-slate-950">
                            Afternoon Session (01:30 PM)
                          </option>
                          <option value="sunset" className="bg-slate-950">
                            Sunset Window (04:00 PM)
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Current Diani Stay / Villa</label>
                      <input
                        name="stayLocation"
                        required
                        type="text"
                        placeholder="e.g. Diani Pearl Resort"
                        className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all"
                      />
                    </div>

                    {submitError ? (
                      <p className="text-sm text-rose-300">{submitError}</p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-[0.15em] py-3.5 rounded-lg transition-all shadow-lg hover:brightness-110 active:scale-[0.99] mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      <Send size={12} className="stroke-[2.5]" />
                      {submitting ? "Sending..." : "Coordinate My Excursion"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

