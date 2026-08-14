import React, { useMemo, useState } from "react";
import { Hotel, HOTELS } from "../data/hotels";
import { Star, MapPin, Users, Umbrella, ChevronRight, BedDouble } from "lucide-react";
import HotelBookingModal from "../components/HotelBookingModal";

// Local hotel images
import imgNep from "../../imports/hotels/nep.jpg";
import imgPapi from "../../imports/hotels/papi.jpg";
import imgSaf from "../../imports/hotels/saf.jpg";
import imgSea from "../../imports/hotels/sea.jpg";
import imgResort from "../../imports/hotels/resort.jpg";
import imgSwah from "../../imports/hotels/swah.jpg";
import imgLeo from "../../imports/hotels/leo.jpg";
import imgLei from "../../imports/hotels/lei.jpg";
import imgReef from "../../imports/hotels/reef.jpg";
import imgPsalms from "../../imports/hotels/psalms.jpg";
import imgJac from "../../imports/hotels/jac.jpg";

const BCH3_BG = new URL("../../imports/bch3.png", import.meta.url).toString();

// Map hotel IDs to their respective images
const HOTEL_IMAGES: Record<string, string> = {
  neptune: imgNep,
  papillow: imgPapi,
  "safari-beach": imgSaf,
  "diani-sea-lodge": imgSea,
  "diani-sea-resort": imgResort,
  "swahili-beach-resort": imgSwah,
  "leopard-hotel": imgLeo,
  leisure: imgLei,
  "diani-reef": imgReef,
  southern: imgPsalms,
  "indian-ocean-beach-club": imgJac,
};

function formatKes(n: number) {
  return `KES ${n.toLocaleString()}`;
}

type FilterState = {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceMin: number;
  priceMax: number;
  propertyType: string;
  guestRatingMin: number;
  beachfrontNear: string;
  swimmingPool: boolean;
  breakfastIncluded: boolean;
  freeWifi: boolean;
  freeCancellation: boolean;
};

const DEFAULT_FILTERS: FilterState = {
  destination: "Diani Beach",
  checkIn: "",
  checkOut: "",
  guests: 2,
  priceMin: 0,
  priceMax: 120000,
  propertyType: "Any",
  guestRatingMin: 0,
  beachfrontNear: "Any",
  swimmingPool: false,
  breakfastIncluded: false,
  freeWifi: false,
  freeCancellation: false,
};

function hotelMatches(h: Hotel, f: FilterState) {
  if (f.destination && h.destination !== f.destination) return false;
  if (f.propertyType !== "Any" && h.propertyType !== f.propertyType) return false;
  if (f.guestRatingMin > 0 && h.guestRating < f.guestRatingMin) return false;
  if (f.priceMin > 0 && h.priceMaxKes < f.priceMin) return false;
  if (f.priceMax > 0 && h.priceMinKes > f.priceMax) return false;
  if (f.beachfrontNear !== "Any") {
    if (f.beachfrontNear === "Beachfront" && h.beachfrontStatus !== "Beachfront") return false;
    if (f.beachfrontNear === "Near Beach" && h.beachfrontStatus !== "Near Beach") return false;
  }
  if (f.swimmingPool && !h.swimmingPool) return false;
  if (f.breakfastIncluded && !h.breakfastIncluded) return false;
  if (f.freeWifi && !h.freeWifi) return false;
  if (f.freeCancellation && !h.freeCancellation) return false;
  return true;
}

function getHotelImage(h: Hotel): string {
  return HOTEL_IMAGES[h.id] || `https://picsum.photos/seed/${h.id}/1400/900`;
}

export default function Hotels() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const destinations = useMemo(() => Array.from(new Set(HOTELS.map((h) => h.destination))), []);
  const allPropertyTypes = useMemo(() => Array.from(new Set(HOTELS.map((h) => h.propertyType))), []);

  const filtered = useMemo(() => HOTELS.filter((h) => hotelMatches(h, filters)), [filters]);

  const openBookingModal = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setTimeout(() => setSelectedHotel(null), 300);
  };

  return (
    <>
      {selectedHotel && (
        <HotelBookingModal
          hotel={selectedHotel}
          guestCount={filters.guests}
          isOpen={isBookingModalOpen}
          onClose={closeBookingModal}
        />
      )}
      <section
        className="relative min-h-screen pt-28 pb-16 text-white"
        style={{
          backgroundImage: `url(${BCH3_BG})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/70 to-zinc-950/90" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <Umbrella className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Hotels</span>
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight">Find your stay in Diani</h1>
            <p className="mt-3 text-stone-300 max-w-2xl">
              Browse through our curated selection of hotels, resorts, and lodges in Diani Beach. Use the filters to find your perfect stay.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
            <aside className="lg:sticky lg:top-28 bg-white/5 border border-white/10 rounded-2xl p-5 h-fit backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Filters</h2>
                <button onClick={() => setFilters(DEFAULT_FILTERS)} className="text-xs font-bold text-amber-300 hover:text-amber-200">Reset</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Destination</label>
                  <select value={filters.destination} onChange={(e) => setFilters((p) => ({ ...p, destination: e.target.value }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm">
                    {destinations.map((d) => (<option key={d} value={d}>{d}</option>))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Check-in</label>
                    <input type="date" value={filters.checkIn} onChange={(e) => setFilters((p) => ({ ...p, checkIn: e.target.value }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Check-out</label>
                    <input type="date" value={filters.checkOut} onChange={(e) => setFilters((p) => ({ ...p, checkOut: e.target.value }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Guests</label>
                  <input type="number" min={1} value={filters.guests} onChange={(e) => setFilters((p) => ({ ...p, guests: Math.max(1, Number(e.target.value || 1)) }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-stone-300 mb-2 font-bold uppercase tracking-widest">Price Range (KES)</label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-300">
                      <span>KES {filters.priceMin.toLocaleString()}</span>
                      <span>KES {filters.priceMax.toLocaleString()}</span>
                    </div>
                    <div className="relative h-6 flex items-center">
                      <div className="absolute left-0 right-0 h-1 rounded-full bg-zinc-700" />
                      <div className="absolute h-1 rounded-full bg-amber-400" style={{ left: `${(filters.priceMin / 120000) * 100}%`, right: `${100 - (filters.priceMax / 120000) * 100}%` }} />
                      <input type="range" min={0} max={120000} step={1000} value={filters.priceMin} onChange={(e) => { const val = Number(e.target.value); setFilters((p) => ({ ...p, priceMin: Math.min(val, p.priceMax - 1000) })); }} className="absolute w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-zinc-900 [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer" />
                      <input type="range" min={0} max={120000} step={1000} value={filters.priceMax} onChange={(e) => { const val = Number(e.target.value); setFilters((p) => ({ ...p, priceMax: Math.max(val, p.priceMin + 1000) })); }} className="absolute w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-zinc-900 [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Property Type</label>
                  <select value={filters.propertyType} onChange={(e) => setFilters((p) => ({ ...p, propertyType: e.target.value }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm">
                    <option value="Any">Any</option>
                    {allPropertyTypes.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Guest Rating</label>
                  <select value={filters.guestRatingMin} onChange={(e) => setFilters((p) => ({ ...p, guestRatingMin: Number(e.target.value) }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm">
                    {[0, 3.5, 4.0, 4.5].map((r) => (<option key={r} value={r}>{r === 0 ? "Any" : `${r}+`}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-stone-300 mb-1 font-bold uppercase tracking-widest">Beachfront / Near Beach</label>
                  <select value={filters.beachfrontNear} onChange={(e) => setFilters((p) => ({ ...p, beachfrontNear: e.target.value }))} className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm">
                    {[{ v: "Any", label: "Any" }, { v: "Beachfront", label: "Beachfront" }, { v: "Near Beach", label: "Near Beach" }].map((opt) => (<option key={opt.v} value={opt.v}>{opt.label}</option>))}
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {[{ k: "swimmingPool", label: "Swimming Pool" }, { k: "breakfastIncluded", label: "Breakfast Included" }, { k: "freeWifi", label: "Free Wi-Fi" }, { k: "freeCancellation", label: "Free Cancellation" }].map((item) => (
                    <label key={item.k} className="flex items-center gap-3 bg-zinc-900/40 border border-white/10 rounded-xl px-3 py-2 cursor-pointer">
                      <input type="checkbox" checked={(filters as any)[item.k]} onChange={(e) => setFilters((p) => ({ ...p, [item.k]: e.target.checked } as any))} className="accent-amber-400" />
                      <span className="text-sm text-stone-200">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Results <span className="text-stone-400 text-sm">({filtered.length})</span></h2>
              </div>
              <div className="space-y-4">
                {filtered.map((h) => (
                  <HotelRow key={h.id} h={h} filters={filters} imageSrc={getHotelImage(h)} onBook={openBookingModal} />
                ))}
                {filtered.length === 0 && (
                  <div className="mt-6 text-stone-300 bg-white/5 border border-white/10 rounded-2xl p-8 text-center">No hotels match these filters.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function HotelRow({
  h,
  filters,
  imageSrc,
  onBook,
}: {
  h: Hotel;
  filters: FilterState;
  imageSrc: string;
  onBook: (hotel: Hotel) => void;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <div className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-400/40 hover:bg-white/[0.07] transition-all duration-300">
      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
        <div className="relative h-64 md:h-full md:min-h-[220px] bg-zinc-900/30 overflow-hidden">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-800/50">
              <div className="w-8 h-8 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
            </div>
          )}
          <img src={imageSrc} alt={h.name} className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setImageLoaded(true)} onError={() => setImageError(true)} />
          {imageError && <div className="absolute inset-0 flex items-center justify-center bg-zinc-800 text-stone-400 text-sm">Image not available</div>}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm rounded-full px-3 py-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
            <span className="text-sm font-bold text-white">{h.guestRating.toFixed(1)}</span>
          </div>
          <div className="absolute top-3 right-3">
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-[10px] font-bold uppercase tracking-wider text-stone-200">{h.propertyType}</span>
          </div>
        </div>
        <div className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-black text-white group-hover:text-amber-300 transition-colors truncate">{h.name}</h3>
                <div className="mt-1.5 text-sm text-stone-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{h.destination}</span>
                  <span className="text-stone-600">·</span>
                  <span className="text-amber-300/80 font-medium">{h.beachfrontStatus === "Beachfront" ? "Beachfront" : h.beachfrontStatus === "Near Beach" ? "Near Beach" : ""}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-stone-500">From</div>
                <div className="text-lg font-black text-amber-300">{formatKes(h.priceMinKes)}</div>
                <div className="text-[10px] text-stone-500">per night</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {h.swimmingPool && <span className="px-2.5 py-1 rounded-lg bg-amber-400/10 border border-amber-400/20 text-[11px] font-semibold text-amber-200">Pool</span>}
              {h.breakfastIncluded && <span className="px-2.5 py-1 rounded-lg bg-emerald-400/10 border border-emerald-400/20 text-[11px] font-semibold text-emerald-200">Breakfast</span>}
              {h.freeWifi && <span className="px-2.5 py-1 rounded-lg bg-blue-400/10 border border-blue-400/20 text-[11px] font-semibold text-blue-200">Wi-Fi</span>}
              {h.freeCancellation && <span className="px-2.5 py-1 rounded-lg bg-rose-400/10 border border-rose-400/20 text-[11px] font-semibold text-rose-200">Free cancellation</span>}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Supports groups & families
            </div>
            <button
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-400 text-slate-950 px-5 py-2.5 rounded-xl hover:bg-amber-300 active:scale-95 transition-all shadow-lg shadow-amber-400/20"
              onClick={() => onBook(h)}
              type="button"
            >
              <BedDouble className="w-3.5 h-3.5" />
              Book Hotel
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
