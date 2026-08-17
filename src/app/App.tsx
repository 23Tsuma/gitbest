import React, { Suspense, useEffect, useState, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";


import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";

import { useTranslation } from "react-i18next";
import { CurrencyProvider, useCurrency } from "./context/CurrencyContext";

/* ---------------- COMPONENTS & LAYOUTS ---------------- */
import { Navbar } from "./components/Navbar";
import KenyaPowerCursor from "./components/KenyaPowerCursor";

import { Footer } from "./components/Footer";
import { BookingModal } from "./components/BookingModal";
import { DianiAIConciergeWidget as AskDianiFloatingWidget } from "./components/AskDianiFloatingWidget";

const FeaturedProperties = React.lazy(() => import("./components/FeaturedProperties").then(m => ({ default: m.FeaturedProperties })));
const DianiMap = React.lazy(() => import("./components/DianiMap").then(m => ({ default: m.DianiMap })));
const InstagramFeed = React.lazy(() => import("./components/InstagramFeed").then(m => ({ default: m.InstagramFeed })));
const NearbyAttractions = React.lazy(() => import("./components/NearbyAttractions").then((m: any) => ({ default: m.default || m })));
const AdminInbox = React.lazy(() => import("./pages/AdminInbox").then(m => ({ default: m.default })));

/* ---------------- PAGES ---------------- */
const PropertyDetails = React.lazy(() => import("./pages/PropertyDetails").then(m => ({ default: m.default })));
const Privacy = React.lazy(() => import("./pages/Privacy").then(m => ({ default: m.default })));
const Terms = React.lazy(() => import("./pages/Terms").then(m => ({ default: m.default })));
const Cookies = React.lazy(() => import("./pages/Cookies").then(m => ({ default: m.default })));
const AirportTransfers = React.lazy(() => import("./pages/AirportTransfers").then(m => ({ default: m.default })));
const SGRTransfers = React.lazy(() => import("./pages/SGRTransfers").then(m => ({ default: m.default })));
const Safaris = React.lazy(() => import("./pages/Safaris").then(m => ({ default: m.default })));
const Excursions = React.lazy(() => import("./pages/Excursions").then(m => ({ default: m.default })));
const Hotels = React.lazy(() => import("./pages/Hotels").then(m => ({ default: m.default })));
const VehicleRentals = React.lazy(() => import("./pages/VehicleRentals").then(m => ({ default: m.default })));
const AboutUs = React.lazy(() => import("./pages/AboutUs").then(m => ({ default: m.default })));
const Saved = React.lazy(() => import("./pages/Saved").then(m => ({ default: m.default })));

/* ---------------- ICONS ---------------- */

import { Users, ChevronDown, Plus, Minus, Home, Building2, ArrowRight, Star, Mail, Phone, MapPin, Send } from "lucide-react";


import bch3 from "../imports/bch3.png";

/* ---------------- CAROUSEL CARDS DATA ---------------- */
const CAROUSEL_CARDS = [
  { name: "Diani Pearl Resort", type: "Luxury Apartments", img: "diani-pearl", priceKes: 20000, id: 3 },
  { name: "Bahari Dhow Villa", type: "Beachfront Luxury", img: "bahari-dhow", priceKes: 28500, id: 7 },
  { name: "Apple Mango", type: "Private Villa", img: "apple-mango", priceKes: 10000, id: 2 },
  { name: "Mum's Backpackers", type: "Beachside Lodge", img: "mums", priceKes: 2200, id: 1 },
  { name: "Coral Beach Resort", type: "Coastal Cottage", img: "coral-beach", priceKes: 8900, id: 5 },
  { name: "Flamboyant Villa", type: "Garden Retreat", img: "flamboyant", priceKes: 22000, id: 6 },
];

async function getCarouselImage(key: string) {
  switch (key) {
    case "diani-pearl":
      return (await import("../imports/diani pearl/Exterior+elevated+2.webp")).default;
    case "bahari-dhow":
      return (await import("../imports/bahari dhow/frontview.jpg")).default;
    case "apple-mango":
      return (await import("../imports/Apple Mango/aerial.jpg")).default;
    case "mums":
      return (await import("../imports/images/mums-2.jpg")).default;
    case "coral-beach":
      return (await import("../imports/coral beach/out.jpg")).default;
    case "flamboyant":
      return (await import("../imports/flamboyant/aerial.webp")).default;
    default:
      return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80";
  }
}

/* Mock Data for Testimonials */
const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Jenkins",
    country: "United Kingdom",
    stayedAt: "Bahari Dhow Villa",
    text: "An absolutely magical stay! Waking up to the sound of the Indian ocean right at our doorstep was breathtaking. The staff went above and beyond.",
    rating: 5,
    date: "June 2026",
  },
  {
    id: 2,
    name: "Michael Müller",
    country: "Germany",
    stayedAt: "Diani Pearl Resort",
    text: "Superb value for money. Spotlessly clean apartments, high-speed Wi-Fi perfect for remote work, and just a short walk away from the beautiful sand banks.",
    rating: 5,
    date: "May 2026",
  },
  {
    id: 3,
    name: "Elena & David",
    country: "Kenya",
    stayedAt: "Flamboyant Villa",
    text: "The perfect weekend getaway. Total privacy, an incredible garden setup, and pristine hospitality. Mum's Backpackers makes booking local gems effortless.",
    rating: 5,
    date: "April 2026",
  },
];

function LoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-slate-700 dark:text-slate-200">
      Loading…
    </div>
  );
}

interface LayoutProps {
  children: React.ReactNode;
}

function whatsappBookingUrl(text: string) {
  return `https://wa.me/254792850349?text=${encodeURIComponent(text)}`;
}

/* ---------------- GLOBAL APP SHELL ---------------- */
function AppShell({ children }: LayoutProps) {
  const location = useLocation();

  useEffect(() => {
    const cursor = document.querySelector(".kp-cursor") as HTMLElement;
    if (!cursor) return;

    const moveCursor = (e: MouseEvent) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    };

    const addActive = () => cursor.classList.add("is-active");
    const removeActive = () => cursor.classList.remove("is-active");

    window.addEventListener("mousemove", moveCursor);

    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [role="button"]');
    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", addActive);
      el.addEventListener("mouseleave", removeActive);
    });

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      interactiveElements.forEach((el) => {
        el.removeEventListener("mouseenter", addActive);
        el.removeEventListener("mouseleave", removeActive);
      });
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 font-sans overflow-x-hidden antialiased">
      <link
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Pinyon+Script&family=Cinzel+Decorative:wght@400;700&family=Herr+Von+Muellerhoff&display=swap"

        rel="stylesheet"
      />
      <KenyaPowerCursor />
      <Navbar />
      <main>{children}</main>
      <AskDianiFloatingWidget />
    </div>
  );
}

/* ---------------- CAROUSEL CARD ---------------- */
function CarouselCard({
  card,
  onClick,
}: {
  card: { name: string; type: string; img: string; priceKes: number; id: number };
  onClick: () => void;
}) {
  const { formatPrice } = useCurrency();
  const [src, setSrc] = useState<string>("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80");

  useEffect(() => {
    let cancelled = false;
    getCarouselImage(card.img).then((img) => {
      if (!cancelled) setSrc(img);
    });
    return () => {
      cancelled = true;
    };
  }, [card.img]);

  return (
    <div
      onClick={onClick}
      className="group/card relative h-36 w-52 rounded-full overflow-hidden shadow-2xl bg-slate-990 border border-white/[0.08] cursor-pointer flex-shrink-0 transition-all duration-300 hover:-translate-y-1.5 mx-2.5"
    >
      <img
        src={src}
        alt={card.name}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover/card:opacity-80 group-hover/card:scale-105 transition-all duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-4 px-6 text-center flex flex-col items-center justify-end h-full pb-5">
        <span className="text-[8px] text-amber-500 uppercase tracking-widest font-bold block mb-0.5">
          {card.type}
        </span>
        <h3 className="text-xs font-semibold text-white group-hover/card:text-amber-500 transition-colors truncate w-full">
          {card.name}
        </h3>
        <p className="text-[11px] text-stone-300 mt-0.5 font-medium">
          {formatPrice(card.priceKes)} <span className="text-[9px] opacity-60">/ nt</span>
        </p>
      </div>

      <div className="absolute top-2 right-6 opacity-0 group-hover/card:opacity-100 transition-opacity bg-amber-500 text-slate-950 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-widest shadow-md">
        View
      </div>
    </div>
  );
}

/* ---------------- STAY OPTIONS DATA ---------------- */
const STAY_OPTIONS = [
  { label: "All Stays", value: "all", type: "all" as const },
  // Holiday Homes section
  { label: "Budget Homes", value: "budget", type: "holiday_home" as const },
  { label: "Mid Range Homes", value: "mid", type: "holiday_home" as const },
  { label: "Luxury Homes", value: "luxury", type: "holiday_home" as const },
  { label: "Beachfront", value: "beachfront", type: "holiday_home" as const },
  // Hotels section
  { label: "Hotels", value: "hotels", type: "hotel" as const },
];

/* ---------------- HOME PAGE ---------------- */
function HomePage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  function Spinning3DWord({
    children,
    accent,
  }: {
    children: React.ReactNode;
    accent?: boolean;
  }) {
    return (
      <motion.span
        className={accent ? "diani-3dSpinWord diani-3dSpinWord--accent" : "diani-3dSpinWord"}

        initial={false}
        style={{
          display: "inline-block",
          transformStyle: "preserve-3d",
          transformOrigin: "center",
        }}

        animate={
          reduceMotion
            ? { rotateX: 0, rotateY: 0, rotateZ: 0 }
            : {
                rotateX: [10, -8, 14, 10],
                rotateY: [-18, 22, -8, -18],
                rotateZ: [0, 0, 0, 0],
              }
        }

        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                duration: accent ? 5.2 : 4.5,
                ease: "easeInOut",
                repeat: Infinity,
                repeatType: "loop",
              }
        }
      >
        {children}
      </motion.span>
    );
  }

  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  const [stayType, setStayType] = useState(STAY_OPTIONS[0]);
  const [guestCount, setGuestCount] = useState(2);
  const [searchFilters, setSearchFilters] = useState({ type: "all", guests: 2 });

  const [showGuestDropdown, setShowGuestDropdown] = useState(false);

  const [formSubmitted, setFormSubmitted] = useState(false);

  const guestDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (guestDropdownRef.current && !guestDropdownRef.current.contains(target)) setShowGuestDropdown(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    const selected = stayType;

    // Update search filters for FeaturedProperties section
    const filterType = selected.type === "holiday_home" ? selected.value : "all";
    setSearchFilters({ type: filterType, guests: guestCount });

    // Dispatch event for FeaturedProperties
    window.dispatchEvent(new CustomEvent("heroSearchSubmitted", {
      detail: { type: filterType, guests: guestCount }
    }));

    // Route navigation based on selection
    if (selected.value === "hotels") {
      // Navigate to hotels page
      navigate(`/hotels${guestCount > 0 ? `?guests=${guestCount}` : ""}`);
    } else if (selected.value === "all") {
      // Navigate to /stay (all properties)
      navigate("/stay");
    } else {
      // Holiday home sub-category: budget, mid, luxury, beachfront
      navigate(`/stay?category=${selected.value}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 4000);
  };

  const holidayHomeOptions = STAY_OPTIONS.filter(o => o.type === "holiday_home");
  const hotelOptions = STAY_OPTIONS.filter(o => o.type === "hotel");
  const allStayOption = STAY_OPTIONS[0];

  return (
    <AppShell>
      {/* HERO CONTAINER */}
      <section className="relative h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-slate-950 px-4 sm:px-6 pb-4">
        <div className="absolute inset-0 z-0">
          <img
            src={bch3}
            alt="Diani Beach Premium Starlit Seashore"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/30 to-slate-950/95" />
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[0.5px]" />
        </div>

        {/* MIDDLE TEXT HERO CONSOLE LAYER */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 pt-32 pb-20 w-full min-h-[80vh] flex flex-col items-center justify-center text-center">
          
          {/* Tagline Badge */}
          <span className="text-[10px] uppercase tracking-[0.4em] text-white font-bold mb-4 drop-shadow-md">
            Welcome to 
          </span>

          {/* Luxury Main Heading (3D spinning effect) */}
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light tracking-wide text-white mb-6 leading-[1.15] drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <p
              style={{
                fontFamily: "'Cinzel Decorative', serif",
                fontSize: "0.68em",
                color: "#fbbf24",
                textShadow: "0 0 18px rgba(251, 191, 36, 0.25)",
              }}
              className="leading-tight drop-shadow"
            >
              Handpicked villas, cottages & luxury apartments in Diani
            </p>
            
            
          </h1>




          {/* Classic Elegant Divider */}
          <div className="flex items-center justify-center gap-4 w-full max-w-xs mb-6" aria-hidden="true">
            <div className="h-[1px] bg-gradient-to-r from-transparent to-amber-400/60 flex-1" />
            <div className="w-1.5 h-1.5 rotate-45 border border-amber-400 bg-amber-500/20" />
            <div className="h-[1px] bg-gradient-to-l from-transparent to-amber-400/60 flex-1" />
          </div>

          {/* Subtitle Text */}
     

          {/* Category Container — glass-morphism like the old search bar */}
          <div className="w-full max-w-3xl mx-auto bg-slate-950/30 border border-white/10 rounded-xl px-4 py-3 shadow-[0_30px_70px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-300 hover:border-white/20">
            
{/* Clickable Prompt */}
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/50 font-medium mb-3 text-center flex items-center justify-center gap-1.5">
              <span>👇</span> Browse by Category — Tap to explore <span>👇</span>
            </p>

            {/* Quick Category Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {[
                { label: "All Stays", value: "all", icon: "🏠" },
                { label: "Budget Homes", value: "budget", icon: "💰" },
                { label: "Mid Range Homes", value: "mid", icon: "⭐" },
                { label: "Luxury Homes", value: "luxury", icon: "👑" },
                { label: "Beachfront", value: "beachfront", icon: "🌊" },
                { label: "Hotels", value: "hotels", icon: "🏨" },
              ].map((btn) => (
                <button
                  key={btn.value}
                  onClick={() => {
                    const matched = STAY_OPTIONS.find(o => o.value === btn.value);
                    if (matched) setStayType(matched);
                    
                    const filterType = matched?.type === "holiday_home" ? btn.value : "all";
                    setSearchFilters({ type: filterType, guests: guestCount });
                    
                    window.dispatchEvent(new CustomEvent("heroSearchSubmitted", {
                      detail: { type: filterType, guests: guestCount }
                    }));
                    
                    if (btn.value === "hotels") {
                      navigate(`/hotels`);
                    } else if (btn.value === "all") {
                      navigate("/stay");
                      document.getElementById("handpicked-stays")?.scrollIntoView({ behavior: "smooth" });
                    } else {
                      navigate(`/stay?category=${btn.value}`);
                    }
                  }}
                  className="group relative inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-gradient-to-r from-amber-400 to-amber-500 text-slate-900 shadow-lg shadow-amber-500/30 border border-amber-300/40 hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105 hover:from-amber-300 hover:to-amber-400 active:scale-95 active:shadow-md transition-all duration-200 cursor-pointer"
                >
                  <span className="text-[13px]">{btn.icon}</span>
                  <span>{btn.label}</span>
                  <span className="inline-block opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>

{/* BOTTOM LAYER CAROUSEL */}
        <div className="relative z-20 w-full -mt-12 pb-4">
          <div className="carousel-wrapper max-w-7xl mx-auto overflow-hidden">
            <div className="carousel-track flex py-1">
              {[...CAROUSEL_CARDS, ...CAROUSEL_CARDS].map((card, idx) => (
                <CarouselCard
                  key={`${card.id}-${idx}`}
                  card={card}
                  onClick={() => navigate(`/property/${card.id}`)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HANDPICKED STAYS */}
      <FeaturedProperties guestCount={searchFilters.guests} propertyType={searchFilters.type} />

      {/* REVIEWS & TESTIMONIALS SECTION */}
      <section className="relative py-12 bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80" 
            alt="Seashore during golden hour" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-slate-950/92 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold mb-1">Guest Diaries</p>
            <h2
              className="text-2xl md:text-3xl font-light tracking-wide text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Stories from <span className="italic font-normal text-emerald-400">Paradise</span>
            </h2>
            <div className="w-12 h-[1px] bg-amber-500/30 mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-white/[0.02] border border-white/[0.05] backdrop-blur-md p-5 rounded-xl shadow-xl transition-all duration-300 hover:bg-white/[0.04] hover:border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-3.5 text-amber-500">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={13} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                  <p className="text-stone-300 text-xs leading-relaxed font-light italic mb-4">
                    "{t.text}"
                  </p>
                </div>

                <div className="border-t border-white/[0.06] pt-3 mt-auto flex items-center justify-between">
                  <div>
                    <h4 className="text-[10px] font-semibold text-white tracking-wider uppercase">{t.name}</h4>
                    <p className="text-[9px] text-slate-500 tracking-wide mt-0.5">{t.country}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 text-[8px] font-bold tracking-widest uppercase bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">
                      {t.stayedAt}
                    </span>
                    <p className="text-[8px] text-slate-500 mt-0.5">{t.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION */}
      <section className="relative py-16 bg-gradient-to-b from-stone-100 to-stone-200/40 text-slate-800 border-t border-stone-200/50">
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-md mx-auto mb-10">
            <p className="text-[9px] uppercase tracking-[0.25em] text-emerald-800 font-bold mb-1">Bespoke Hospitality</p>
            <h2
              className="text-2xl md:text-3xl font-light tracking-wide text-slate-900"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Connect With <span className="italic font-normal text-emerald-700">Our Concierge</span>
            </h2>
            <div className="w-10 h-[1px] bg-emerald-700/20 mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-5 flex flex-col justify-between gap-4">
              <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4 flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 text-emerald-700 flex items-center justify-center shrink-0 border border-stone-200">
                    <Phone size={14} />
                  </div>
                  <div>
                    <p className="text-[8px] text-stone-400 uppercase tracking-wider font-bold">Call / Text</p>
                    <a href="tel:+254792850349" className="text-xs font-bold text-slate-800 hover:text-emerald-700 block transition-colors">+254 792 850349</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 text-emerald-700 flex items-center justify-center shrink-0 border border-stone-200">
                    <Mail size={14} />
                  </div>
                  <div>
                    <p className="text-[8px] text-stone-400 uppercase tracking-wider font-bold">Email Us</p>
                    <a href="mailto:info@mumsbackpackers.com" className="text-xs font-bold text-slate-800 hover:text-emerald-700 block transition-colors truncate">info@mumsbackpackers.com</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 text-emerald-700 flex items-center justify-center shrink-0 border border-stone-200">
                    <MapPin size={14} />
                  </div>
                  <div>
                    <p className="text-[8px] text-stone-400 uppercase tracking-wider font-bold">Location</p>
                    <p className="text-xs font-medium text-slate-700">Diani Beach Road, Kenya</p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappBookingUrl("Hello Concierge team! I am looking to plan an upcoming vacation in Diani.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-700 text-white shadow-md hover:bg-emerald-800 active:scale-[0.99] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm">💬</span>
                  <span className="text-[10px] uppercase tracking-widest font-bold">WhatsApp Concierge</span>
                </div>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

            <form onSubmit={handleFormSubmit} className="md:col-span-7 bg-white border border-stone-200 p-5 sm:p-6 rounded-xl shadow-sm space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[8px] font-bold uppercase tracking-wider text-stone-400">Your Name</label>
                  <input required type="text" placeholder="John Doe" className="w-full text-xs px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-slate-800 placeholder-stone-400 focus:outline-none focus:border-emerald-700/40 focus:bg-white transition" />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-bold uppercase tracking-wider text-stone-400">Email Address</label>
                  <input required type="email" placeholder="john@example.com" className="w-full text-xs px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-slate-800 placeholder-stone-400 focus:outline-none focus:border-emerald-700/40 focus:bg-white transition" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-bold uppercase tracking-wider text-stone-400">Subject</label>
                <input required type="text" placeholder="Inquiry details" className="w-full text-xs px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-slate-800 placeholder-stone-400 focus:outline-none focus:border-emerald-700/40 focus:bg-white transition" />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-bold uppercase tracking-wider text-stone-400">Message</label>
                <textarea required rows={3} placeholder="How can we help make your trip memorable..." className="w-full text-xs px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-slate-800 placeholder-stone-400 focus:outline-none focus:border-emerald-700/40 focus:bg-white transition resize-none" />
              </div>

              <button
                type="submit"
                disabled={formSubmitted}
                className={`w-full flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest font-bold py-2.5 px-4 rounded-lg transition active:scale-[0.995] ${
                  formSubmitted
                    ? "bg-emerald-700 text-white cursor-default"
                    : "bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
                }`}
              >
                {formSubmitted ? (
                  <span>✓ Message Dispatched</span>
                ) : (
                  <>
                    <span>Submit Message</span>
                    <Send size={11} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

/* ---------------- ANIMATED ROUTER MATRIX ---------------- */
function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/stay" element={<AppShell><FeaturedProperties /></AppShell>} />
        <Route path="/map" element={<AppShell><DianiMap /></AppShell>} />

        <Route path="/hotels" element={<AppShell><Hotels /></AppShell>} />
        <Route path="/vehicle-rentals" element={<AppShell><VehicleRentals /></AppShell>} />

        <Route path="/about-us" element={<AppShell><AboutUs /></AppShell>} />
        <Route path="/property/:propertyId" element={<AppShell><PropertyDetails /></AppShell>} />

        <Route path="/privacy" element={<AppShell><Privacy /></AppShell>} />
        <Route path="/terms" element={<AppShell><Terms /></AppShell>} />
        <Route path="/cookies" element={<AppShell><Cookies /></AppShell>} />
        <Route path="/nearby" element={<AppShell><NearbyAttractions /></AppShell>} />
        <Route path="/airport-transfers" element={<AppShell><AirportTransfers /></AppShell>} />
        <Route path="/sgr-transfers" element={<AppShell><SGRTransfers /></AppShell>} />
        <Route path="/safaris" element={<AppShell><Safaris /></AppShell>} />
        <Route path="/saved" element={<AppShell><Saved /></AppShell>} />
        <Route path="/excursions" element={<AppShell><Excursions /></AppShell>} />
        <Route path="/admin/inquiries" element={<AppShell><AdminInbox /></AppShell>} />
      </Routes>
    </Suspense>
  );
}

/* ---------------- ROOT APPLICATION ---------------- */
export default function App() {
  return (
    <CurrencyProvider>
      <BrowserRouter>
        <AnimatedRoutes />
        <Footer />
        <BookingModal />
      </BrowserRouter>
    </CurrencyProvider>
  );
}

