import React, { useState } from "react";
import PageHero from "../components/PageHero";
import { useTranslation } from "react-i18next";
import {
  Train,
  ShieldCheck,
  Compass,
  Anchor,
  Send,
  Users,
  Armchair,
  CheckCircle,
  MapPin,
} from "lucide-react";
import { useMemo } from "react";
import { sendServiceEmail, buildServiceMailtoFallback } from "../services/formEmail";
import bch3 from "../../imports/bch3.png";
import sgr from "../../imports/sgr.jpg";

export default function SGRTransfers() {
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

    const subject = "SGR Transfer Service Request";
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
        title: "Schedule Matching",
        desc: "Perfectly timed tracking for both the Morning Inter-County and Afternoon Express trains.",
        icon: <Train size={18} className="text-amber-400" />,
      },
      {
        title: "Seamless Platform Pickup",
        desc: "Your driver awaits you outside Miritini Terminus, eliminating taxi-touts hassle completely.",
        icon: <ShieldCheck size={18} className="text-emerald-400" />,
      },
      {
        title: "Bypass Smart Routing",
        desc: "We utilize the new Dongo Kundu bypass routes to avoid the unpredictable Likoni ferry delays.",
        icon: <Compass size={18} className="text-amber-400" />,
      },
      {
        title: "安心 Stress-Free Planning",
        desc: "Clear communication with driver details sent straight to your phone prior to departure.",
        icon: <Anchor size={18} className="text-emerald-400" />,
      },
    ],
    []
  );

  return (
    <div
      className="min-h-screen text-slate-100 pb-20 bg-cover bg-center bg-no-repeat bg-fixed relative selection:bg-amber-500 selection:text-slate-950"
      style={{
        backgroundImage:`url(${bch3})`
          
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/40 to-slate-950/70 backdrop-blur-[1px] z-10" />

      <div className="relative z-20">
        <PageHero
          eyebrow={<span className="text-amber-500 tracking-[0.3em]">Bespoke Coastal Hospitality</span>}
          title={
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent font-light">
              SGR Train Transfers
            </span>
          }
          subtitle={
            <span className="text-white">
              {t(
                "pages.sgrSubtitle",
                "Arriving via the Madaraka Express? Secure a private transfer from Mombasa Miritini Station directly across to your Diani beach stay."
              )}
            </span>
          }
          accent="blue"
        />

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 space-y-6">
              <div className="relative bg-slate-900/30 border border-white/[0.06] rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="h-full w-full opacity-70 bg-gradient-to-b from-amber-400/10 via-transparent to-transparent" />
                </div>

                <div className="relative">
                  <div className="w-full h-48 sm:h-60 rounded-xl overflow-hidden mb-6 relative">
                    <img
                      src={sgr}
                      alt="SGR Madaraka Express Train - Mombasa Terminus"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-md">
                      Madaraka Express - Mombasa Terminus
                    </span>
                  </div>

                  <h2
                    className="text-base sm:text-lg font-light tracking-wide text-white mb-1"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    From the Tracks to the <span className="italic font-normal text-emerald-400">Indian Ocean</span>
                  </h2>

                  <p className="text-slate-300 text-xs leading-relaxed mb-6">
                    The journey from Miritini Station down to the South Coast can be complicated. Our professional drivers ensure a fluid, air-conditioned transition through mainland routes right onto Diani Beach Road.
                  </p>

                  <div className="h-[1px] w-full bg-gradient-to-r from-white/10 via-white/5 to-transparent mb-6" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {features.map((c) => (
                      <div
                        key={c.title}
                        className="group rounded-xl border border-white/[0.06] bg-slate-950/20 p-4 hover:bg-slate-950/35 hover:border-amber-400/25 hover:shadow-md transition-all duration-300"
                      >
                        <div className="mb-2.5 p-1.5 w-fit rounded-lg bg-slate-900/50 border border-white/5 shadow-sm group-hover:scale-110 transition-transform">
                          {c.icon}
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-white/90">
                          {c.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                          {c.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href="https://wa.me/254792850349?text=Hello%20Concierge!%20I%20would%20like%20to%20reserve%20an%20SGR%20Miritini%20transfer%20to%20Diani."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl bg-[#0a0f18] text-white shadow-xl hover:brightness-110 active:scale-[0.99] transition-all group border border-white/5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">🚂</span>
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-amber-400">
                      Custom Group Arrangements?
                    </p>
                    <p className="text-xs text-slate-400 font-light">
                      Travelling with large luggage or tour groups? Ping us on WhatsApp
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-white group-hover:translate-x-1 transition-transform bg-white/10 px-3 py-1 rounded-lg">
                  Chat Now →
                </span>
              </a>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5">
              <div className="relative bg-slate-900/40 border border-white/[0.06] rounded-2xl p-5 sm:p-8 backdrop-blur-xl shadow-2xl">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />

                {formSubmitted ? (
                  <div className="text-center py-16">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={24} className="text-emerald-400" />
                    </div>
                    <h3 className="text-white text-lg font-medium mb-1.5">
                      Booking Request Dispatched!
                    </h3>
                    <p className="text-slate-400 text-xs max-w-xs mx-auto font-light">
                      Our concierge desk will verify details and route your confirmation voucher via email within 10 minutes.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <input type="hidden" name="serviceType" value="SGR Transfer Request" />
                    <div className="mb-2">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 font-bold block mb-1">
                        SGR Concierge
                      </span>
                      <h3 className="text-md font-medium text-white">
                        Book Station Pickup
                      </h3>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        Lead Passenger
                      </label>
                      <input
                        name="leadPassenger"
                        required
                        type="text"
                        placeholder="John Doe"
                        className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs placeholder:text-slate-700 focus:outline-none focus:border-amber-500/40 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          Train Schedule
                        </label>
                        <select
                          name="trainSchedule"
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 cursor-pointer"
                        >
                          <option value="morning" className="bg-slate-950">
                            Morning Inter-County
                          </option>
                          <option value="afternoon" className="bg-slate-950">
                            Afternoon Express
                          </option>
                          <option value="night" className="bg-slate-950">
                            Night Passenger train
                          </option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          Arrival Date
                        </label>
                        <input
                          name="arrivalDate"
                          required
                          type="date"
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs [color-scheme:dark] focus:outline-none focus:border-amber-500/40"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Users size={10} /> Passengers
                        </label>
                        <input
                          name="passengers"
                          required
                          type="number"
                          min={1}
                          defaultValue={2}
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 transition-all"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Armchair size={10} /> Coach Class
                        </label>
                        <select
                          name="coachClass"
                          className="w-full bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-500/40 cursor-pointer"
                        >
                          <option value="economy" className="bg-slate-950">
                            Economy Class
                          </option>
                          <option value="first" className="bg-slate-950">
                            First Class
                          </option>
                          <option value="premium" className="bg-slate-950">
                            Premium Class
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <MapPin size={10} className="text-amber-400" /> Destination Stay (Diani)
                      </label>
                      <input
                        name="destinationStay"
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
                      className={`w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-[0.15em] py-3.5 rounded-lg transition-all shadow-lg hover:brightness-110 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed ${
                        submitting ? "opacity-80 cursor-not-allowed" : ""
                      }`}
                    >
                      {submitting ? (
                        <span>Sending...</span>
                      ) : formSubmitted ? (
                        <span>✓ Transfer Linked to Schedule</span>
                      ) : (
                        <>
                          <span>Coordinate My Pickup</span>
                          <Send size={11} />
                        </>
                      )}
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

