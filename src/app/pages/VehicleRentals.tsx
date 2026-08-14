  import React, { useEffect, useMemo, useState } from "react";
import { Car, Bike, MapPin, Star, Calendar, X } from "lucide-react";
import { useLocation } from "react-router-dom";

const BCH3_BG = new URL("../../imports/bch3.png", import.meta.url).toString();

const VEHICLE_IMAGES = {
  saloon: new URL("../../imports/vehicles/saloon.jpg", import.meta.url).toString(),
  medium: new URL("../../imports/vehicles/medium.jpg", import.meta.url).toString(),
  noah: new URL("../../imports/vehicles/noah.jpg", import.meta.url).toString(),
  mazda: new URL("../../imports/vehicles/mazda.jpg", import.meta.url).toString(),
  harrier: new URL("../../imports/vehicles/harrier.jpg", import.meta.url).toString(),
  chauffer: new URL("../../imports/vehicles/chauffer.jpg", import.meta.url).toString(),
  prado: new URL("../../imports/vehicles/prado tx.jpg", import.meta.url).toString(),
  cruiser: new URL("../../imports/vehicles/cruiser.jpg", import.meta.url).toString(),
  honda: new URL("../../imports/vehicles/honda.jpg", import.meta.url).toString(),
};



type RentalType = "car" | "motorbike";

type Rental = {
  id: string;
  type: RentalType;
  name: string;
  rating: number;
  includes: string[];
  priceDisplay: string;
  pricing: string;
  image: string;
  whatsappText: (pickup: string, dropoff: string) => string;
};

const RENTALS: Rental[] = [
  {
    id: "car-sedan",
    type: "car",
    name: "Saloon Cars",
    rating: 4.6,
    includes: ["100 km free", "Extra @ KES 35.00 / km", "Clean and serviced vehicle"],
    priceDisplay: "KES 3,500 / day",
    pricing: "100 km free · Extra @ KES 35.00 / km",
image: VEHICLE_IMAGES.saloon,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Saloon Car (KES 3,500/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-medium",
    type: "car",
    name: "Medium",
    rating: 4.7,
    includes: ["100 km free", "Extra @ KES 40.00 / km", "Comfortable seating"],
    priceDisplay: "KES 4,000 / day",
    pricing: "100 km free · Extra @ KES 40.00 / km",
image: VEHICLE_IMAGES.medium,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Medium car (KES 4,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-noah-voxy",
    type: "car",
    name: "Noah / Voxy",
    rating: 4.7,
    includes: ["100 km free", "Extra @ KES 80.00 / km", "Spacious family van"],
    priceDisplay: "KES 8,000 / day",
    pricing: "100 km free · Extra @ KES 80.00 / km",
image: VEHICLE_IMAGES.noah,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Noah / Voxy (KES 8,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-rav4-xtrail",
    type: "car",
    name: "Rav 4 / XTrail / Mazda 5CX",
    rating: 4.8,
    includes: ["100 km free", "Extra @ KES 100.00 / km", "SUV comfort"],
    priceDisplay: "KES 10,000 / day",
    pricing: "100 km free · Extra @ KES 100.00 / km",
image: VEHICLE_IMAGES.mazda,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Rav 4 / XTrail / Mazda 5CX (KES 10,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-harrier-lexus",
    type: "car",
    name: "Harrier / Lexus",
    rating: 4.9,
    includes: ["100 km free", "Extra @ KES 150.00 / km", "Luxury ride"],
    priceDisplay: "KES 15,000 / day",
    pricing: "100 km free · Extra @ KES 150.00 / km",
image: VEHICLE_IMAGES.harrier,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Harrier / Lexus (KES 15,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-7l-van",
    type: "car",
    name: "7L Van (Chauffeur Driven)",
    rating: 4.8,
    includes: ["Chauffeur driven", "Group transport", "Comfortable seating"],
    priceDisplay: "KES 22,000 / day",
    pricing: "Chauffeur driven",
image: VEHICLE_IMAGES.chauffer,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a 7L Van (Chauffeur Driven, KES 22,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-prado-tx",
    type: "car",
    name: "Prado TX",
    rating: 4.9,
    includes: ["Extra @ KES 250.00 / km", "Off-road ready", "Premium 4x4"],
    priceDisplay: "KES 25,000 / day",
    pricing: "Extra @ KES 250.00 / km",
image: VEHICLE_IMAGES.prado,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Prado TX (KES 25,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "car-landcruiser",
    type: "car",
    name: "Landcruiser Safari Van",
    rating: 5.0,
    includes: ["Chauffeur driven", "Safari ready", "Premium comfort"],
    priceDisplay: "KES 40,000 / day",
    pricing: "Chauffeur driven",
image: VEHICLE_IMAGES.cruiser,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Landcruiser Safari Van (Chauffeur Driven, KES 40,000/day). Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
  {
    id: "motorbike-standard",
    type: "motorbike",
    name: "Motorbike (Motocross)",
    rating: 4.5,
    includes: ["Helmet (if available)", "Quick pickup", "Day-to-day servicing"],
    priceDisplay: "KES 2,500 – 6,000 / day",
    pricing: "Rates between KES 2,500 – 6,000 / day",
image: VEHICLE_IMAGES.honda,
    whatsappText: (pickup, dropoff) => "Hi Mum's Backpackers! I would like to rent a Motorbike. Pickup: " + pickup + ", Return: " + dropoff + ".",
  },
];

function whatsappBookingUrl(text: string) {
  return "https://wa.me/254792850349?text=" + encodeURIComponent(text);
}

function RentalFormModal(props: { rental: Rental; onClose: () => void }) {
  const { rental, onClose } = props;
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupDate || !returnDate) return;
    setSubmitted(true);
    const msg = rental.whatsappText(pickupDate, returnDate);
    window.open(whatsappBookingUrl(msg), "_blank", "noopener,noreferrer");
    setTimeout(() => onClose(), 1500);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-zinc-900 border border-white/10 rounded-2xl p-6 sm:p-8 w-full max-w-md shadow-2xl shadow-amber-500/10">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition">
          <X className="w-4 h-4 text-white" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          {rental.type === "car" ? <Car className="w-6 h-6 text-amber-400" /> : <Bike className="w-6 h-6 text-amber-400" />}
          <h3 className="text-lg font-bold text-white">Rent {rental.name}</h3>
</div>
        <p className="text-amber-300 text-sm font-bold mb-1">{rental.priceDisplay}</p>
        <p className="text-stone-400 text-xs mb-6">{rental.pricing}</p>

        {submitted ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-emerald-400" />
            </div>
            <p className="text-white font-medium">Request sent via WhatsApp!</p>
            <p className="text-stone-400 text-xs mt-1">We will confirm your rental shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-stone-300 text-[10px] font-bold uppercase tracking-widest mb-1.5">Pickup from (Date)</label>
              <input required type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full bg-zinc-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500/40 transition-all [color-scheme:dark]" />
            </div>
            <div>
              <label className="block text-stone-300 text-[10px] font-bold uppercase tracking-widest mb-1.5">Return on (Date)</label>
              <input required type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)}
                min={pickupDate || new Date().toISOString().split("T")[0]}
                className="w-full bg-zinc-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500/40 transition-all [color-scheme:dark]" />
            </div>
            <button type="submit" disabled={!pickupDate || !returnDate}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider py-3 rounded-xl transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
              <Calendar className="w-4 h-4" /> Rent Vehicle
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function VehicleRentals() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const paramType = searchParams.get("type");
  const initialRentalType: RentalType = paramType === "motorbike" ? "motorbike" : "car";

  const [rentalType, setRentalType] = useState<RentalType>(initialRentalType);
  const [rentalFormTarget, setRentalFormTarget] = useState<Rental | null>(null);

  useEffect(() => {
    setRentalType(initialRentalType);
  }, [initialRentalType]);

  const filtered = useMemo(() => {
    return RENTALS.filter((r) => r.type === rentalType);
  }, [rentalType]);

  return (
    <section className="relative min-h-screen pt-28 pb-16 text-white"
      style={{
        backgroundImage: `url(${BCH3_BG})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/70 to-zinc-950/90" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
            <MapPin className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">Vehicle Rentals</span>
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tight">{rentalType === "car" ? "Car" : "Motorbike"} Rentals in Diani</h1>
          <p className="mt-3 text-stone-300 max-w-2xl">Pick your ride, choose your dates, and rent it directly.</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            className={`px-4 py-2 rounded-xl border font-bold text-sm transition ${rentalType === "car" ? "bg-amber-400 text-slate-950 border-amber-400" : "bg-white/5 border-white/10 text-stone-200 hover:bg-white/10"}`}
            onClick={() => setRentalType("car")}
          >
            <Car className="inline w-4 h-4 mr-2 -mt-0.5" />Car
          </button>
          <button
            className={`px-4 py-2 rounded-xl border font-bold text-sm transition ${rentalType === "motorbike" ? "bg-amber-400 text-slate-950 border-amber-400" : "bg-white/5 border-white/10 text-stone-200 hover:bg-white/10"}`}
            onClick={() => setRentalType("motorbike")}
          >
            <Bike className="inline w-4 h-4 mr-2 -mt-0.5" />Motorbike
          </button>
        </div>

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r) => (
            <div key={r.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-400/40 transition flex flex-col">
              <div className="relative h-36 sm:h-40 overflow-hidden">
                <img src={r.image} alt={r.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[9px] font-bold uppercase tracking-widest">
                  {r.type === "car" ? <Car className="w-3 h-3" /> : <Bike className="w-3 h-3" />}
                  {r.type === "car" ? "Self-Drive Car" : "Motorbike"}
                </span>
              </div>

              <div className="p-4 sm:p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-amber-300">
                      <Star className="w-4 h-4 fill-amber-300" />
                      <span className="font-black">{r.rating.toFixed(1)}</span>
                    </div>
                    <h2 className="mt-2 text-lg sm:text-xl font-black">{r.name}</h2>
                    <div className="mt-2 text-amber-300 text-base sm:text-lg font-black">{r.priceDisplay}</div>
                    <div className="mt-1 text-stone-300 text-sm">{r.pricing}</div>
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5">
                  {r.includes.map((inc) => (
                    <li key={inc} className="text-sm text-stone-200 flex items-start gap-2">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      {inc}
                    </li>
                  ))}
                </ul>

                <button onClick={() => setRentalFormTarget(r)}
                  className="mt-auto pt-4 inline-flex items-center justify-center w-full gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-amber-500/20">
                  <Calendar className="w-4 h-4" /> Rent Vehicle
                </button>
              </div>
            </div>
          ))}
        </div>

        {rentalFormTarget && (
          <RentalFormModal rental={rentalFormTarget} onClose={() => setRentalFormTarget(null)} />
        )}
      </div>
    </section>
  );
}
