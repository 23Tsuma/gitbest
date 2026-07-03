import React, { useEffect, useState, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CurrencyProvider, useCurrency } from "./context/CurrencyContext";

/* ---------------- COMPONENTS & LAYOUTS ---------------- */
import { Navbar } from "./components/Navbar";
import { FeaturedProperties } from "./components/FeaturedProperties";
import { DianiMap } from "./components/DianiMap";
import { InstagramFeed } from "./components/InstagramFeed";
import { Footer } from "./components/Footer";
import { BookingModal } from "./components/BookingModal";
import { DianiAIConciergeWidget as AskDianiFloatingWidget } from "./components/AskDianiFloatingWidget";
import NearbyAttractions from "./components/NearbyAttractions";

/* ---------------- PAGES ---------------- */
import PropertyDetails from "./pages/PropertyDetails";
import AboutUs from "./pages/AboutUs";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Cookies from "./pages/Cookies";

/* ---------------- ICONS ---------------- */
import { Users, ChevronDown, Plus, Minus, Home, ArrowRight, Star, Mail, Phone, MapPin, Send } from "lucide-react";

/* ---------------- LOCAL HERO IMAGES ---------------- */
import mnazi from "../imports/mnazi.png";

/* ---------------- CAROUSEL IMAGES ---------------- */
import carouselImg1 from "../imports/diani pearl/Exterior+elevated+2.webp";
import carouselImg2 from "../imports/bahari dhow/frontview.jpg";
import carouselImg4 from "../imports/Apple Mango/aerial.jpg";
import carouselImg5 from "../imports/images/mums-2.jpg";
import carouselImg6 from "../imports/coral beach/out.jpg";
import carouselImg7 from "../imports/flamboyant/aerial.webp";

const CAROUSEL_CARDS = [
  { name: "Diani Pearl Resort", type: "Luxury Apartments", img: carouselImg1, priceKes: 20000, id: 3 },
  { name: "Bahari Dhow Villa", type: "Beachfront Luxury", img: carouselImg2, priceKes: 28500, id: 7 },
  { name: "Apple Mango", type: "Private Villa", img: carouselImg4, priceKes: 10000, id: 2 },
  { name: "Mum's Backpackers", type: "Beachside Lodge", img: carouselImg5, priceKes: 2200, id: 1 },
  { name: "Coral Beach Resort", type: "Coastal Cottage", img: carouselImg6, priceKes: 8900, id: 5 },
  { name: "Flamboyant Villa", type: "Garden Retreat", img: carouselImg7, priceKes: 22000, id: 6 },
];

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

const villaImages = [mnazi];

interface LayoutProps {
  children: React.ReactNode;
}

function whatsappBookingUrl(text: string) {
  return `https://wa.me/254792850349?text=${encodeURIComponent(text)}`;
}

/* ---------------- GLOBAL APP SHELL ---------------- */
function AppShell({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 font-sans overflow-x-hidden antialiased">
      <link 
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Pinyon+Script&display=swap" 
        rel="stylesheet" 
      />
      <Navbar />
      <main>{children}</main>
      <AskDianiFloatingWidget />
    </div>
  );
}

/* ---------------- HOME PAGE ---------------- */
function HomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  
  const [currentBg, setCurrentBg] = useState(0);
  const [propertyType, setPropertyType] = useState("all");
  const [guestCount, setGuestCount] = useState(2);
  const [searchFilters, setSearchFilters] = useState({ type: "all", guests: 2 });
  
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);

  const [formSubmitted, setFormSubmitted] = useState(false);

  const typeDropdownRef = useRef<HTMLDivElement>(null);
  const guestDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % villaImages.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (guestDropdownRef.current && !guestDropdownRef.current.contains(target)) setShowGuestDropdown(false);
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(target)) setShowTypeDropdown(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    setSearchFilters({ type: propertyType, guests: guestCount });
    window.dispatchEvent(new Event("heroSearchSubmitted"));
    document.getElementById("handpicked-stays")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 4000);
  };

  const typeLabels: Record<string, string> = { 
    all: t("hero.allStays"), 
    villa: t("hero.villas"), 
    cottage: t("hero.cottages"),
    resort: t("hero.resorts"),
    apartment: t("hero.apartments"),
  };

  return (
    <AppShell>
      {/* HERO SECTION - RICH GRADIENT WITH MOTION BACKGROUND */}
      <section className="relative min-h-[95vh] w-full flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6">
        <div className="absolute inset-0 z-0">
          {villaImages.map((imgSrc, idx) => (
            <img
              key={imgSrc}
              src={imgSrc}
              alt="Diani Backdrop"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-[2500ms] ease-in-out ${
                idx === currentBg ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/40 to-[#0a0f18]" />
        </div>

        <div className="relative z-10 max-w-5xl text-center mx-auto pt-24 pb-12">
          <div className="inline-flex items-center gap-2 mb-6 bg-white/5 border border-white/10 backdrop-blur-md px-4 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase text-amber-200 font-bold">
              {t("hero.badge")}
            </span>
          </div>

          <h1
            className="text-4xl sm:text-5xl md:text-7xl font-light tracking-wide text-white mb-6 leading-[1.1]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <span>{t("hero.headline1")}</span>{" "}
            <span
              className="inline-block bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500 bg-clip-text text-transparent px-1"
              style={{ fontFamily: "'Pinyon Script', cursive", fontSize: "1.3em" }}
            >
              Diani
            </span>{" "}
            <span className="font-normal italic block md:inline text-stone-200">{t("hero.headline2")}</span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-stone-300 max-w-2xl mx-auto mb-12 font-light tracking-wide leading-relaxed">
            {t("hero.subtitle")}
          </p>

          {/* CHROME DROP FILTER CONSOLE - FLEXBOX COMPACT SINGLE ROW FIX */}
          <div className="relative z-30 mx-auto bg-slate-950/60 border border-white/15 p-2 rounded-xl shadow-2xl backdrop-blur-xl max-w-2xl w-full">
            <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-0">
              
              {/* Stay Type Field */}
              <div ref={typeDropdownRef} className="relative flex-1 text-left">
                <div
                  onClick={() => { setShowTypeDropdown(!showTypeDropdown); setShowGuestDropdown(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 rounded-lg transition cursor-pointer"
                >
                  <Home size={16} className="text-amber-400 shrink-0" />
                  <div className="flex flex-col min-w-0 leading-tight">
                    <span className="text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-0.5">{t("hero.stayType")}</span>
                    <span className="text-white font-semibold text-sm truncate">{typeLabels[propertyType]}</span>
                  </div>
                  <ChevronDown size={14} className={`text-stone-400 ml-auto transition-transform shrink-0 ${showTypeDropdown ? "rotate-180" : ""}`} />
                </div>
                {showTypeDropdown && (
                  <div className="absolute top-[115%] left-0 w-full bg-slate-950 border border-white/10 rounded-xl p-1.5 shadow-2xl z-50">
                    {Object.entries(typeLabels).map(([key, label]) => (
                      <button 
                        key={key} 
                        onClick={() => { setPropertyType(key); setShowTypeDropdown(false); }}
                        className={`w-full text-left px-3 py-2 text-sm rounded-lg transition ${propertyType === key ? "bg-amber-400 text-slate-950 font-bold" : "text-stone-300 hover:bg-white/5"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Subtle Vertical Divider on Desktop */}
              <div className="hidden md:block h-7 w-[1px] bg-white/10 mx-2" />

              {/* Guests Field */}
              <div ref={guestDropdownRef} className="relative flex-1 text-left border-t md:border-t-0 border-white/10 pt-1 md:pt-0">
                <div
                  onClick={() => { setShowGuestDropdown(!showGuestDropdown); setShowTypeDropdown(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 rounded-lg transition cursor-pointer"
                >
                  <Users size={16} className="text-amber-400 shrink-0" />
                  <div className="flex flex-col min-w-0 leading-tight">
                    <span className="text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-0.5">{t("hero.guests")}</span>
                    <span className="text-white font-semibold text-sm">{guestCount} {guestCount === 1 ? t("hero.guest") : t("hero.guests")}</span>
                  </div>
                  <ChevronDown size={14} className={`text-stone-400 ml-auto transition-transform shrink-0 ${showGuestDropdown ? "rotate-180" : ""}`} />
                </div>
                {showGuestDropdown && (
                  <div className="absolute top-[115%] left-0 w-52 bg-slate-950 border border-white/10 rounded-xl p-4 shadow-2xl z-50">
                    <p className="text-[9px] text-stone-400 uppercase tracking-widest font-bold mb-3">{t("hero.numberOfGuests")}</p>
                    <div className="flex items-center justify-between">
                      <button 
                        disabled={guestCount <= 1} 
                        onClick={() => setGuestCount(p => p - 1)}
                        className="w-8 h-8 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg flex items-center justify-center transition disabled:opacity-20"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="font-bold text-base text-white">{guestCount}</span>
                      <button 
                        onClick={() => setGuestCount(p => p + 1)}
                        className="w-8 h-8 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg flex items-center justify-center transition"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Search Submit Action Button */}
              <div className="pt-2 md:pt-0 md:pl-2 shrink-0">
                <button
                  onClick={handleSearch}
                  className="w-full md:w-auto whitespace-nowrap flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 py-2.5 px-5 rounded-lg font-bold transition shadow-md hover:brightness-110"
                >
                  <span className="text-xs uppercase tracking-wider">{t("hero.findProperties")}</span>
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-1.5 max-w-xl mx-auto">
            {["Beachfront", "Private Pool", "Luxury Villas", "Boutique Options"].map((tag) => (
              <button 
                key={tag} 
                className="px-3 py-1 bg-white/[0.04] border border-white/5 text-stone-300 text-[11px] tracking-wide rounded-full hover:bg-white/10 hover:text-white transition"
              >
                {tag}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* INFINITE SCROLL CAROUSEL SECTION - MOODY COAL */}
      <section className="relative py-12 bg-[#0a0f18] overflow-hidden border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 mb-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1.5">Curated Experiences</p>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-light text-white tracking-wide">Signature Stays Handpicked For You</h2>
        </div>

        <div className="carousel-wrapper">
          <div className="carousel-track">
            {[...CAROUSEL_CARDS, ...CAROUSEL_CARDS].map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                onClick={() => navigate(`/property/${card.id}`)}
                className="group/card relative h-72 w-80 rounded-2xl overflow-hidden shadow-2xl bg-slate-900 border border-white/[0.03] cursor-pointer flex-shrink-0 transition-all duration-300 hover:-translate-y-1 mx-3"
              >
                <img 
                  src={card.img} 
                  alt={card.name} 
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover/card:opacity-85 group-hover/card:scale-105 transition-all duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <span className="text-[9px] text-amber-400 uppercase tracking-widest font-bold block mb-1">{card.type}</span>
                  <h3 className="text-base font-medium text-white group-hover/card:text-amber-300 transition-colors truncate">{card.name}</h3>
                  <p className="text-xs text-stone-400 mt-1">{formatPrice(card.priceKes)} <span className="text-[10px] opacity-60">/ night</span></p>
                </div>
                
                <div className="absolute top-4 right-4 opacity-0 group-hover/card:opacity-100 transition-opacity bg-amber-400 text-slate-950 text-[9px] font-bold px-2.5 py-1 rounded-md uppercase tracking-widest shadow-md">
                  Explore
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HANDPICKED MAIN DIRECTORY LISTINGS - ECO MINT & COCONUT SURFACES */}
      <section id="handpicked-stays" className="relative py-16 bg-gradient-to-b from-stone-50 via-emerald-50/20 to-stone-100">
        <div className="max-w-7xl mx-auto px-4">
          <FeaturedProperties guestCount={searchFilters.guests} propertyType={searchFilters.type} />
        </div>
      </section>

      {/* REVIEWS & TESTIMONIALS SECTION - ULTRA DARK PREMIUM GLASSMUSE */}
      <section className="relative py-20 bg-[#060a12] border-t border-slate-950 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <p className="text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-2">Guest Diaries</p>
            <h2 
              className="text-3xl md:text-4xl font-light tracking-wide text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Stories from <span className="italic font-normal text-emerald-400">Paradise</span>
            </h2>
            <div className="w-12 h-[1px] bg-amber-400/30 mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((t) => (
              <div 
                key={t.id}
                className="bg-white/[0.02] border border-white/[0.05] backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl transition-all duration-300 hover:bg-white/[0.04] hover:border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-5 text-amber-400">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                  <p className="text-stone-300 text-sm leading-relaxed font-light italic mb-6">
                    "{t.text}"
                  </p>
                </div>

                <div className="border-t border-white/[0.06] pt-4 mt-auto flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-white tracking-wider uppercase">{t.name}</h4>
                    <p className="text-[10px] text-slate-500 tracking-wide mt-0.5">{t.country}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">
                      {t.stayedAt}
                    </span>
                    <p className="text-[9px] text-slate-500 mt-1">{t.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION - COMPACT SANDSTONE CHAMPAGNE THEME */}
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
            
            {/* Left side Info Cards */}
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

              {/* Minimal Messenger Link */}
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

            {/* Right side Compact Form */}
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

/* ---------------- LAYOUT WRAPPER ---------------- */
function PageLayout({ children }: LayoutProps) {
  return <AppShell>{children}</AppShell>;
}

/* ---------------- ANIMATED ROUTER MATRIX ---------------- */
function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <Routes location={location}>
      <Route path="/" element={<HomePage />} />
      <Route path="/stay" element={<PageLayout><FeaturedProperties /></PageLayout>} />
      <Route path="/map" element={<PageLayout><DianiMap /></PageLayout>} />
      <Route path="/gallery" element={<PageLayout><InstagramFeed /></PageLayout>} />
      <Route path="/about-us" element={<PageLayout><AboutUs /></PageLayout>} />
      <Route path="/property/:propertyId" element={<PageLayout><PropertyDetails /></PageLayout>} />
      <Route path="/privacy" element={<PageLayout><Privacy /></PageLayout>} />
      <Route path="/terms" element={<PageLayout><Terms /></PageLayout>} />
      <Route path="/cookies" element={<PageLayout><Cookies /></PageLayout>} />
      <Route path="/nearby" element={<PageLayout><NearbyAttractions /></PageLayout>} />
    </Routes>
  );
}

/* ---------------- ROOT APP APPLICATION ---------------- */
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