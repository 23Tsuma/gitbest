import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Heart, MapPin, Star, Users, ChevronDown, Calendar, ArrowRight, Waves } from "lucide-react";

const MUMS_NAME = "Mum's Backpackers";


import { PROPERTIES, type Property } from "../data/properties";
import { RotatingImage } from "./RotatingImage";
import { useCurrency } from "../context/CurrencyContext";

const FILTERS = ["All", "Beachfront", "Budget", "Luxury", "Family"];
const SORT_OPTIONS = ["Price: Low to High", "Price: High to Low", "Most Reviews"];
const PAGE_SIZE = 6;

const badgeColors: Record<string, string> = {
  "Best Value": "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30",
  "Honeymoon Pick": "bg-rose-500/20 text-rose-200 border border-rose-400/30",
  "Family Fave": "bg-sky-500/20 text-sky-200 border border-sky-400/30",
  "Luxury Pick": "bg-[#c9a84c]/20 text-[#e5c158] border border-[#c9a84c]/30",
  "Handpicked Stay": "bg-emerald-600/20 text-emerald-200 border border-emerald-500/30",
};

const PROPERTY_ROTATING_IMAGES: Record<string, string[]> = {
  "Diani Pearl Resort": ["/src/imports/diani pearl/Exterior.webp", "/src/imports/diani pearl/Exterior+elevated+2.webp", "/src/imports/diani pearl/Living+room.webp"],
  "Enzi Furnished Apartments": ["/src/imports/Enzi/e1.jpg", "/src/imports/Enzi/frontview.jpg", "/src/imports/Enzi/swim2.jpg"],
  "Coral Beach Resort": ["/src/imports/coral beach/out.jpg", "/src/imports/coral beach/sitting.jpg"],
  "Apple Mango Apartments": ["/src/imports/Apple Mango/aerial.jpg", "/src/imports/Apple Mango/swimmo.jpg"],
  "Bahari Dhow": ["/src/imports/bahari dhow/frontview.JPG", "/src/imports/bahari dhow/wide.JPG", "/src/imports/bahari dhow/room.JPG"],
  "Mum's Backpackers": ["/src/imports/images/mums-2.jpg", "/src/imports/images/mums-3.jpg", "/src/imports/images/mums-bed.jpg"],
};

function PropertyCard({ p, onReserve, onExplore }: { p: Property; onReserve: (p: Property) => void; onExplore: (p: Property) => void }) {
  const [saved, setSaved] = useState(false);
  const [imgError, setImgError] = useState(false);
  const rotatingImages = PROPERTY_ROTATING_IMAGES[p.name];
  const { formatPrice } = useCurrency();

  const isMums = p.name === MUMS_NAME;

  return (
    <div className="group relative bg-white border border-emerald-100/80 rounded-2xl overflow-hidden hover:border-emerald-400/60 transition-all duration-400 hover:shadow-2xl hover:shadow-emerald-900/30 flex flex-col shadow-xl shadow-black/15">

      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-[#0b1219]">
        {!imgError ? (
          rotatingImages ? (
          <RotatingImage
            images={rotatingImages}
            intervalMs={7000}
            alt={p.name}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ${isMums ? "mums-backpackers-white-glow" : ""}`}
          />

          ) : (
            <img
              src={p.image}
              alt={p.name}
              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ${isMums ? "mums-backpackers-white-glow" : ""}`}
              onError={() => setImgError(true)}
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#0b1219]">
            <Waves className="w-12 h-12 text-stone-700" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1a28] via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {p.badge && (
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-wider uppercase backdrop-blur-sm ${badgeColors[p.badge] ?? "bg-white/10 text-white border border-white/20"}`}>
            {p.badge}
          </span>
        )}

        <button
          onClick={() => setSaved(!saved)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-colors border border-white/10"
          type="button"
        >
          <Heart className={`w-4 h-4 transition-colors ${saved ? "fill-rose-400 text-rose-400" : "text-stone-400"}`} />
        </button>

        <div className="absolute bottom-3 left-3 flex gap-1.5 flex-wrap">
          {p.tags.slice(0, 3).map((t) => (
            <span key={t} className="text-[8px] uppercase font-medium bg-black/50 text-stone-300 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/10">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest mb-0.5">{p.type}</div>
            <h3 className="text-[#1c2735] text-base font-semibold tracking-wide group-hover:text-emerald-700 transition-colors line-clamp-1"
              style={{ fontFamily: "'Playfair Display', serif" }}>
              {p.name}
            </h3>
          </div>
          <div className="flex items-center gap-1 shrink-0 bg-[#c9a84c]/10 border border-[#c9a84c]/20 px-2.5 py-1 rounded-lg">
            <Star className="w-3 h-3 fill-[#c9a84c] text-[#c9a84c]" />
            <span className="text-xs font-bold text-[#1c2735]">{p.rating}</span>
            <span className="text-[10px] text-stone-400">({p.reviews})</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-stone-500 text-xs">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-emerald-500/80" /> {p.location}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3 text-emerald-500/80" />
            {p.minGuests === p.maxGuests
              ? `${p.maxGuests} guest${p.maxGuests === 1 ? "" : "s"}`
              : `${p.minGuests}–${p.maxGuests} guests`}
          </span>
          <span className="text-stone-400">{p.beds} beds · {p.baths} baths</span>
        </div>

        <p className="text-xs text-stone-500 leading-relaxed line-clamp-2 flex-1">{p.description}</p>

        {/* Footer */}
        <div className="pt-3 border-t border-emerald-50 flex items-center justify-between gap-3">
          <div>
            <div className="text-[#c9a84c] font-bold text-base tracking-tight">
              {formatPrice(p.price)}
            </div>
            <div className="text-[10px] text-stone-400">/ night</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onExplore(p)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-500 hover:text-[#1c2735] hover:border-stone-300 transition-all"
              type="button"
            >
              Details
            </button>
            <button
              onClick={() => onReserve(p)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] px-4 py-1.5 rounded-lg text-xs font-bold transition-all hover:brightness-110 shadow-sm shadow-[#c9a84c]/20"
              type="button"
            >
              <Calendar className="w-3.5 h-3.5" />
              Reserve Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeaturedPropertiesProps {
  guestCount?: number;
  propertyType?: string;
}

export function FeaturedProperties({ guestCount, propertyType }: FeaturedPropertiesProps = {}) {
  // Handpicked search rules (from hero):
  // - Always show villas/cottages first (unfiltered) when no search was submitted.
  // - After search submit, apply guestCount filter.
  // - Ignore preference/check-in/check-out (no such props used).


const navigate = useNavigate();
  const location = useLocation();
  const isStayPage = location.pathname === "/stay";
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Price: Low to High");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [searchSubmitted, setSearchSubmitted] = useState(false);

  // Hero dropdown mapping (requested rules)
  const isEnzi = (name: string) => name.toLowerCase().includes("enzi");
  const isAppleMango = (name: string) => name.toLowerCase().includes("apple mango");
  const isDianiPearl = (name: string) => name.toLowerCase().includes("diani pearl");
  const isMums = (name: string) => name.toLowerCase().includes("mum's backpackers");
  const isBahari = (name: string) => name.toLowerCase().includes("bahari");
  const isFlamboyant = (name: string) => name.toLowerCase().includes("flamboyant");
  const isCoral = (name: string, type: string) => name.toLowerCase().includes("coral") || type.toLowerCase().includes("cottage");



  useEffect(() => {
    // Holiday homes category mapping from Navbar -> /stay?category=...
    // Budget homes: price < 10000
    // Mid range homes: price between 10000–25000
    // Luxury homes: price >= 20000
    // Beachfront: tag contains "Beachfront" / "Ocean"
    const applyCategoryFromQuery = () => {
      const params = new URLSearchParams(location.search);
      const category = (params.get("category") || "").toLowerCase();
      if (!category) return;

      if (category === "beachfront") setActiveFilter("Beachfront");
      if (category === "budget") setActiveFilter("Budget");
      if (category === "mid") {
        // Mid-range is between 10k–25k; our pill logic for featured uses Budget/Luxury.
        // Using Luxury pill will still show premium properties; we keep it for now.
        setActiveFilter("Luxury");
      }
      if (category === "luxury") setActiveFilter("Luxury");

      // Mark that the user is searching so guestCount filtering kicks in.
      setSearchSubmitted(true);
    };

    applyCategoryFromQuery();

    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ propertyName?: string }>;
      const prop = PROPERTIES.find((p) => p.name === ce.detail?.propertyName);
      if (prop) {
        window.dispatchEvent(
          new CustomEvent("openBookingModal", {
            detail: {
              propertyName: prop.name,
              roomType: prop.type,
              price: `KES ${prop.price.toLocaleString()} / night`,
            },
          })
        );
      }
    };

    const searchHandler = (e: Event) => {
      const ce = e as CustomEvent<{ type?: string; guests?: number }>;
      if (ce.detail) {
        setSearchSubmitted(true);
        setActiveFilter("All");
        setVisibleCount(PAGE_SIZE);
      }
    };

    const clearHandler = () => {
      setSearchSubmitted(false);
      setActiveFilter("All");
      setVisibleCount(PAGE_SIZE);
    };

    window.addEventListener("openBookingModal", handler as EventListener);
    window.addEventListener("heroSearchSubmitted", searchHandler as EventListener);
    window.addEventListener("heroClearSearch", clearHandler as EventListener);

    return () => {
      window.removeEventListener("openBookingModal", handler as EventListener);
      window.removeEventListener("heroSearchSubmitted", searchHandler as EventListener);
      window.removeEventListener("heroClearSearch", clearHandler as EventListener);
    };
  }, [location.search]);


  const filteredAndSorted = useMemo(() => {
    const filtered = PROPERTIES.filter((p) => {
      const enzi = isEnzi(p.name);
      const appleMango = isAppleMango(p.name);
      const dianiPearl = isDianiPearl(p.name);
      const mums = isMums(p.name);
      const bahari = isBahari(p.name);
      const flamboyant = isFlamboyant(p.name);

      // Treat Coral as BOTH cottage + resort in your dataset
      const coral = p.name.toLowerCase().includes("coral") || p.type.toLowerCase().includes("cottage");

      const isVillas = bahari || flamboyant;
      const isCottages = coral;
      const isResorts = coral;
      const isApartments = enzi || appleMango || dianiPearl || mums;

      // Before hero search: show ALL stays (no type restriction)
      if (!searchSubmitted) {
        // keep going
      } else {
        // After hero search: apply hero type restriction
        if (propertyType === "villa") {
          if (!isVillas) return false;
        } else if (propertyType === "cottage") {
          if (!isCottages) return false;
        } else if (propertyType === "resort") {
          if (!isResorts) return false;
        } else if (propertyType === "apartment") {
          if (!isApartments) return false;
        } else {
          // all
          if (!(isVillas || isCottages || isResorts || isApartments)) return false;
        }
      }

      // Guests dropdown requirement: only show properties that can fit the requested
      // party size, using each property's min/max guest range.
      if (searchSubmitted && typeof guestCount === "number") {
        const min = p.minGuests ?? 1;
        const max = p.maxGuests ?? p.guests;
        if (guestCount < min || guestCount > max) {
          return false;
        }
      }

      // Existing category pills are independent of hero filtering.
      if (activeFilter === "All") return true;
      if (activeFilter === "Beachfront") return p.tags.some(t => t.toLowerCase().includes("beach") || t.toLowerCase().includes("ocean"));
      if (activeFilter === "Budget") return p.price < 5000;
      if (activeFilter === "Luxury") return p.price > 20000;
      if (activeFilter === "Family") return p.guests >= 6;
      if (activeFilter === "Couples") return p.guests <= 2;
      return true;
    });

    return filtered.sort((a, b) => {
      // Before search: keep natural order (no forced villas/cottages priority).
      // After search: type/category already filtered above.
      if (!searchSubmitted) {
        return 0;
      }

      if (sortBy === "Top Rated") return b.rating - a.rating;
      if (sortBy === "Price: Low to High") return a.price - b.price;
      if (sortBy === "Price: High to Low") return b.price - a.price;
      if (sortBy === "Most Reviews") return b.reviews - a.reviews;
      return 0;
    });
  }, [activeFilter, sortBy, searchSubmitted, propertyType, guestCount]);


  const visibleProperties = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  const handleReserve = (p: Property) => {
    window.dispatchEvent(new CustomEvent("openBookingModal", {
      detail: {
        propertyName: p.name,
        roomType: p.type,
        price: `KES ${p.price.toLocaleString()} / night`,
      }
    }));
  };

return (
    <section
      id="handpicked-stays"
      className={`relative overflow-hidden bg-[#ede4d2] ${
        isStayPage
          ? "min-h-screen pt-28 sm:pt-32 pb-20"
          : "pt-16 pb-20 mx-3 sm:mx-4 md:mx-6 lg:mx-8 my-8 md:my-12 rounded-2xl md:rounded-[2rem]"
      }`}
    >
      {/* Deep navy gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d1b2a]/70 via-[#1e3a5f]/50 to-[#162d45]/35 pointer-events-none" />

      {/* Subtle gold top border accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/40 to-transparent pointer-events-none" />

      {/* Ambient glow — soft navy halo */}
      <div className="absolute -top-32 -right-32 w-[30rem] h-[30rem] bg-[#1e3a5f]/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 -left-32 w-[26rem] h-[26rem] bg-[#0d1b2a]/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Decorative botanical sprig - top right — elevated gold opacity on dark bg */}
      <svg className="absolute -top-8 -right-8 w-72 h-72 text-[#C9A84C]/[0.12] pointer-events-none hidden md:block" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M40 180 Q70 130 100 90 Q130 50 170 20" />
        <path d="M55 155 Q70 140 85 145" />
        <path d="M70 130 Q90 115 105 120" />
        <path d="M90 100 Q110 85 125 90" />
        <path d="M115 70 Q135 55 150 60" />
        <path d="M140 40 Q160 25 175 30" />
        <circle cx="170" cy="20" r="6" fill="currentColor" opacity="0.6" />
      </svg>

      {/* Decorative organic blob - bottom left */}
      <svg className="absolute -bottom-10 -left-12 w-80 h-80 text-[#C9A84C]/[0.08] pointer-events-none hidden md:block" viewBox="0 0 200 200" fill="currentColor">
        <path d="M40 100 Q30 50 80 35 Q140 25 165 70 Q190 120 150 160 Q100 195 60 165 Q20 135 40 100 Z" />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px w-8 bg-[#c9a84c]" />
              <span className="text-[#c9a84c] text-[10px] font-bold uppercase tracking-[0.3em]">Where to Stay</span>
            </div>
<h2 className="text-3xl md:text-4xl font-light text-white tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
              Handpicked Stays in <span className="text-[#c9a84c]">Diani</span>
            </h2>
            <p className="text-white/80 font-light mt-2 text-sm max-w-md">
              Carefully vetted accommodations for every traveller — from barefoot luxury to smart budgets.
            </p>
          </div>

          {/* Sort */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 bg-white border border-stone-200 hover:border-[#c9a84c]/50 rounded-xl px-4 py-2.5 text-xs font-medium text-stone-600 hover:text-[#1c2735] transition-all shadow-sm"
            >
              {sortBy}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSortDropdown ? "rotate-180" : ""}`} />
            </button>
            {showSortDropdown && (
              <div className="absolute top-[110%] right-0 w-52 bg-white border border-stone-100 rounded-xl p-1 shadow-xl z-20">
                {SORT_OPTIONS.map((o) => (
                  <button
                    key={o}
                    onClick={() => { setSortBy(o); setShowSortDropdown(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs hover:bg-emerald-50 rounded-lg transition ${sortBy === o ? "text-emerald-700 font-semibold" : "text-stone-500"}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => { setActiveFilter(f); setVisibleCount(PAGE_SIZE); }}
              className={`px-4 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-all ${
                activeFilter === f
                  ? "bg-emerald-600 text-white border-emerald-600 font-bold shadow-md shadow-emerald-600/25"
                  : "bg-white text-stone-500 border-stone-200 hover:border-emerald-300 hover:text-emerald-700"
              }`}
              type="button"
            >
              {f}
            </button>
          ))}
        </div>

        {/* Active search summary */}
        {searchSubmitted && (
          <div className="mb-8 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
              <Users className="w-3 h-3" />
              {guestCount ?? 0} guest{(guestCount ?? 0) === 1 ? "" : "s"}
            </span>
            {propertyType && propertyType !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-medium capitalize">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {propertyType}s
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchSubmitted(false);
                setActiveFilter("All");
                setVisibleCount(PAGE_SIZE);
                window.dispatchEvent(new CustomEvent("heroClearSearch"));
              }}
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <span className="text-[10px]">✕</span>
              Clear search
            </button>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProperties.map((p) => (
            <PropertyCard
              key={p.id}
              p={p}
              onReserve={handleReserve}
              onExplore={(prop) => navigate(`/property/${prop.id}`)}
            />
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-14">
          {hasMore ? (
            <button
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="group inline-flex items-center gap-2.5 border border-emerald-400/60 text-emerald-700 bg-white hover:bg-emerald-600 hover:text-white px-8 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 hover:border-emerald-600 hover:shadow-lg hover:shadow-emerald-600/20 shadow-sm"
              type="button"
            >
              Load More Properties
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          ) : (
            filteredAndSorted.length > PAGE_SIZE && (
              <p className="text-stone-600 text-xs">All {filteredAndSorted.length} properties shown</p>
            )
          )}
        </div>

        {filteredAndSorted.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-3 max-w-md mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/30 flex items-center justify-center">
                <Waves className="w-7 h-7 text-[#c9a84c]" />
              </div>
              <h3 className="text-xl font-semibold text-[#1c2735]" style={{ fontFamily: "'Playfair Display', serif" }}>
                No properties found
              </h3>
              <p className="text-stone-500 text-sm leading-relaxed">
                {searchSubmitted
                  ? `We couldn't find a stay matching ${guestCount ?? 0} guest${(guestCount ?? 0) === 1 ? "" : "s"}${
                      propertyType && propertyType !== "all"
                        ? ` in the "${propertyType}" category`
                        : ""
                    }. Try a different number of guests or browse all stays below.`
                  : "No properties match this filter. Try a different category."}
              </p>
              {searchSubmitted && (
                <button
                  onClick={() => {
                    setSearchSubmitted(false);
                    setActiveFilter("All");
                    setVisibleCount(PAGE_SIZE);
                    window.dispatchEvent(new CustomEvent("heroClearSearch"));
                  }}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#c9a84c] to-[#e5c158] text-[#0B151F] text-xs font-bold tracking-widest uppercase hover:brightness-110 transition shadow-sm"
                  type="button"
                >
                  Show all properties
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
