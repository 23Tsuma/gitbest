import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, MessageCircle, X, Car, Bike, Calendar } from "lucide-react";

import logoImg from "../../imports/logo.jpeg";
import { PROPERTIES } from "../data/properties";

function whatsappBookingUrl(text: string) {
  return `https://wa.me/254792850349?text=${encodeURIComponent(text)}`;
}

const otherLinkKeys = [
  { key: "nearby", path: "/nearby", label: "What to do" },
  { key: "airportTransfers", path: "/airport-transfers", label: "Airport Transfers" },
  { key: "sgrTransfers", path: "/sgr-transfers", label: "SGR Transfers" },
  { key: "safaris", path: "/safaris", label: "Safaris" },
  { key: "excursions", path: "/excursions", label: "Excursions" },
] as const;

export function Navbar() {
  const navigate = useNavigate();

const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileHomesOpen, setMobileHomesOpen] = useState(false);
  const [mobileVehiclesOpen, setMobileVehiclesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [stayMenuOpen, setStayMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);

  const location = useLocation();
  const lightThemeRoutes = ["/about-us", "/privacy", "/terms", "/cookies"];
  const usesLightNavbar = lightThemeRoutes.some((route) => location.pathname.startsWith(route));

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

useEffect(() => {
    setMobileMenuOpen(false);
    setMobileHomesOpen(false);
    setMobileVehiclesOpen(false);
    setMobileServicesOpen(false);
    setStayMenuOpen(false);
    setServicesMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [mobileMenuOpen]);

  const goto = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const stayProperties = PROPERTIES;
  const isStayActive = location.pathname === "/stay" || location.pathname.startsWith("/property/");

  const hotelsPath = "/hotels";
  const vehiclesPath = "/vehicle-rentals";
  const isHotelsActive = location.pathname === hotelsPath;
  const isVehiclesActive = location.pathname === vehiclesPath;

  const searchParams = new URLSearchParams(location.search);
  const rentalTypeParam = searchParams.get("type");
  const isCarActive = location.pathname === vehiclesPath && (!rentalTypeParam || rentalTypeParam === "car");
  const isMotorbikeActive = location.pathname === vehiclesPath && rentalTypeParam === "motorbike";

  const [vehiclesMenuOpen, setVehiclesMenuOpen] = useState(false);

  const navTextColor = "text-slate-200";
  const activeTabText = "text-white";
  const navHover = "hover:text-amber-300";
  const linkColor = usesLightNavbar ? "text-slate-950 hover:bg-slate-100/20" : "text-slate-100 hover:bg-white/10";
  const navTabBase = "text-[15px] font-medium transition-colors duration-200";

  return (
    <nav className="fixed inset-x-0 top-3 z-50 px-4 sm:px-5 transition-all duration-300">
<div className={`relative mx-auto max-w-6xl rounded-full border backdrop-blur-2xl shadow-2xl py-2 px-4 md:px-6 pointer-events-auto transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/95 border-amber-400/40 shadow-xl shadow-amber-500/30"
          : (location.pathname === "/")
            ? "bg-slate-950/0 border-amber-400/0 shadow-none"
            : "bg-slate-950/20 border-amber-400/5 shadow-sm shadow-amber-500/5"
      }`}>
        <div className="flex md:grid md:grid-cols-12 items-center justify-between gap-3">
          
          {/* COLUMN 1: BRAND LOGO & TITLE */}
          <div className="md:col-span-3 flex items-center justify-start">
            <button onClick={() => goto("/")} className="flex items-center gap-2 group shrink-0">
              <div className="relative">
                <img
                  src={logoImg}
                  alt="Mum's Backpackers"
                  className="h-8 w-8 rounded-full object-cover border-2 border-amber-400/90 shadow-xl shadow-amber-400/20 transition-all"
                />
              </div>
              <span className="inline text-base font-serif font-semibold tracking-tight text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)] whitespace-nowrap" style={{ animation: 'mums-glow 5s ease-in-out infinite' }}>
                Mum's Backpackers
              </span>
            </button>
          </div>

          {/* COLUMN 2: MAIN TABS */}
          <div className="hidden md:flex md:col-span-6 items-center justify-center gap-6 text-sm font-medium text-slate-100 whitespace-nowrap">

            {/* Holiday homes Dropdown */}
            <div
              className="relative py-1"
              onMouseEnter={() => setStayMenuOpen(true)}
              onMouseLeave={() => setStayMenuOpen(false)}
            >
              <button
                className={`${navTabBase} inline-flex items-center gap-1.5 ${stayMenuOpen || location.pathname === "/stay" ? activeTabText : navTextColor} ${navHover}`}
                type="button"
              >
                Holiday homes
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${stayMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {stayMenuOpen && (
                <div className="absolute left-0 top-full pt-1 min-w-[220px] z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden">
                    <div className="flex flex-col py-0.5">
                      {[
                        { label: "Budget homes", category: "budget" },
                        { label: "Mid range homes", category: "mid" },
                        { label: "Luxury homes", category: "luxury" },
                        { label: "Beachfront", category: "beachfront" },
                      ].map((opt) => (
                        <button
                          key={opt.category}
                          onClick={() => {
                            goto(`/stay?category=${opt.category}`);
                            setStayMenuOpen(false);
                          }}
                          className="text-left px-3.5 py-1.5 text-[13px] font-sans font-light italic tracking-wide text-slate-200 transition-all duration-150 hover:bg-amber-500/10 hover:text-amber-300 block w-full truncate"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hotels Direct Link (Popup Panel Removed) */}
            <button
              onClick={() => goto(hotelsPath)}
              className={`${navTabBase} ${isHotelsActive ? activeTabText : navTextColor} ${navHover}`}
            >
              Hotels
            </button>

            {/* Vehicle rentals dropdown */}
            <div
              className="relative py-1"
              onMouseEnter={() => {
                setVehiclesMenuOpen(true);
                setStayMenuOpen(false);
                setServicesMenuOpen(false);
              }}
              onMouseLeave={() => {
                setVehiclesMenuOpen(false);
              }}
            >
              <button
                className={`${navTabBase} inline-flex items-center gap-1.5 ${
                  isVehiclesActive ? activeTabText : navTextColor
                } ${navHover}`}
                type="button"
              >
                Vehicle rentals
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${vehiclesMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {vehiclesMenuOpen && (
                <div className="absolute left-0 top-full pt-1 min-w-[200px] z-[80]">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden p-2">
                    <div className="grid grid-cols-1 gap-1">
                      <button
                        onClick={() => {
                          setVehiclesMenuOpen(false);
                          goto(`${vehiclesPath}?type=car`);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] font-light italic transition-all duration-150 ${
                          isCarActive ? "bg-amber-500/15 text-amber-300" : "text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        <Car className="w-4 h-4 text-amber-300" />
                        Car
                      </button>
                      <button
                        onClick={() => {
                          setVehiclesMenuOpen(false);
                          goto(`${vehiclesPath}?type=motorbike`);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] font-light italic transition-all duration-150 ${
                          isMotorbikeActive ? "bg-amber-500/15 text-amber-300" : "text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        <Bike className="w-4 h-4 text-amber-300" />
                        Motorbike
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Services dropdown */}
            <div
              className="relative py-1"
              onMouseEnter={() => {
                setServicesMenuOpen(true);
                setStayMenuOpen(false);
                setVehiclesMenuOpen(false);
              }}
              onMouseLeave={() => {
                setServicesMenuOpen(false);
              }}
            >
              <button
                className={`${navTabBase} inline-flex items-center gap-1.5 ${
                  servicesMenuOpen ||
                  location.pathname === "/airport-transfers" ||
                  location.pathname === "/sgr-transfers" ||
                  location.pathname === "/safaris" ||
                  location.pathname === "/excursions"
                    ? activeTabText
                    : navTextColor
                } ${navHover}`}
                type="button"
              >
                Services
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {servicesMenuOpen && (
                <div className="absolute left-0 top-full pt-1 min-w-[220px] z-[80]">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden p-2">
                    <div className="grid grid-cols-1 gap-1">
                      {[
                        { key: "airportTransfers", path: "/airport-transfers", label: "Airport Transfers" },
                        { key: "sgrTransfers", path: "/sgr-transfers", label: "SGR Transfers" },
                        { key: "safaris", path: "/safaris", label: "Safaris" },
                        { key: "excursions", path: "/excursions", label: "Excursions" },
                      ].map((svc) => (
                        <button
                          key={svc.key}
                          onClick={() => {
                            setServicesMenuOpen(false);
                            goto(svc.path);
                          }}
                          className={`text-left px-3.5 py-2 rounded-lg text-[13px] font-light italic transition-all duration-150 ${
                            location.pathname === svc.path
                              ? "bg-amber-500/15 text-amber-300"
                              : "text-slate-200 hover:bg-white/5 hover:text-amber-300"
                          }`}
                        >
                          {svc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {otherLinkKeys
              .filter((link) =>
                ["stay", "airportTransfers", "sgrTransfers", "safaris", "excursions"].includes(link.key)
                  ? false
                  : true
              )
              .map((link) => (
                <button
                  key={link.key}
                  onClick={() => goto(link.path)}
                  className={`${navTabBase} ${location.pathname === link.path ? activeTabText : navTextColor} ${navHover}`}
                >
                  {link.label}
                </button>
              ))}

          </div>

          {/* COLUMN 3: ACTIONS BUTTONS */}
          <div className="flex md:col-span-3 items-center justify-end gap-2.5 shrink-0">
            <a
              href={whatsappBookingUrl("Hi Mum's Backpackers! I would like to make a booking.")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center justify-center gap-1 text-[11px] font-medium bg-orange-500 text-white px-3 py-1.5 rounded-full hover:bg-orange-600 transition-colors whitespace-nowrap shadow-md shadow-orange-500/30"
            >
              <MessageCircle className="w-3 h-3" />
              WhatsApp
            </a>

            <Link
              to="/stay"
              className="hidden md:inline-flex items-center justify-center text-[11px] font-medium bg-amber-500 text-slate-950 px-3 py-1.5 rounded-full hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Book Your Stay
            </Link>

            <Link
              to="/saved"
              className="hidden md:inline-flex items-center justify-center text-[11px] font-medium bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              My Saves
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded transition-colors ${linkColor}`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

{/* Mobile Full-Screen Menu - rendered via portal to escape the backdrop-filtered navbar container */}
        {mobileMenuOpen &&
          createPortal(
<div className={`fixed inset-0 top-0 z-[100] md:hidden overflow-y-auto animate-in fade-in duration-200 ${
            usesLightNavbar
              ? "bg-white/30 backdrop-blur-md"
              : "bg-slate-950/30 backdrop-blur-md"
          }`}>
            <div className={`flex items-center justify-between px-5 py-4 ${
              usesLightNavbar ? "border-b border-slate-950/10" : "border-b border-white/10"
            }`}>
              <button onClick={() => goto("/")} className="flex items-center gap-2 group shrink-0">
                <img
                  src={logoImg}
                  alt="Mum's Backpackers"
                  className="h-8 w-8 rounded-full object-cover border-2 border-amber-400/90 shadow-xl shadow-amber-400/20"
                />
                <span className="inline text-lg font-serif font-semibold tracking-tight text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)] whitespace-nowrap">
                  Mum's Backpackers
                </span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className={`p-2 rounded transition-colors ${
                  usesLightNavbar ? "text-slate-950 hover:bg-slate-950/5" : "text-slate-100 hover:bg-white/10"
                }`}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="px-6 py-6 space-y-1.5">

              {/* Holiday homes Dropdown (first item) */}
              <div>
                <button
                  onClick={() => setMobileHomesOpen(!mobileHomesOpen)}
                  className={`w-full flex items-center justify-between py-3 text-left text-lg font-medium transition-colors ${
                    usesLightNavbar
                      ? isStayActive ? "text-amber-600" : "text-slate-900 hover:text-amber-600"
                      : isStayActive ? "text-amber-300" : "text-slate-100 hover:text-amber-300"
                  }`}
                >
                  Holiday Homes
                  <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${mobileHomesOpen ? "rotate-180" : ""}`} />
                </button>
                {mobileHomesOpen && (
                  <div className="pl-3 border-l mb-2 space-y-1">
                    {[
                      { label: "Budget homes", category: "budget" },
                      { label: "Mid range homes", category: "mid" },
                      { label: "Luxury homes", category: "luxury" },
                      { label: "Beachfront", category: "beachfront" },
                    ].map((opt) => (
                      <button
                        key={opt.category}
                        onClick={() => goto(`/stay?category=${opt.category}`)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-base font-light italic transition-colors ${
                          usesLightNavbar
                            ? "text-slate-600 hover:bg-slate-950/5"
                            : "text-slate-300 hover:bg-white/5 hover:text-amber-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Hotels Direct Link */}
              <button
                onClick={() => goto(hotelsPath)}
                className={`w-full text-left py-3 text-lg font-medium transition-colors ${
                  usesLightNavbar
                    ? isHotelsActive ? "text-amber-600" : "text-slate-900 hover:text-amber-600"
                    : isHotelsActive ? "text-amber-300" : "text-slate-100 hover:text-amber-300"
                }`}
              >
                Hotels
              </button>

              {/* Vehicle rentals Dropdown */}
              <div>
                <button
                  onClick={() => setMobileVehiclesOpen(!mobileVehiclesOpen)}
                  className={`w-full flex items-center justify-between py-3 text-left text-lg font-medium transition-colors ${
                    usesLightNavbar
                      ? isVehiclesActive ? "text-amber-600" : "text-slate-900 hover:text-amber-600"
                      : isVehiclesActive ? "text-amber-300" : "text-slate-100 hover:text-amber-300"
                  }`}
                >
                  Vehicle Rentals
                  <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${mobileVehiclesOpen ? "rotate-180" : ""}`} />
                </button>
                {mobileVehiclesOpen && (
                  <div className="pl-3 border-l mb-2 space-y-1">
                    <button
                      onClick={() => goto(`${vehiclesPath}?type=car`)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-base font-light italic transition-colors ${
                        usesLightNavbar
                          ? "text-slate-600 hover:bg-slate-950/5"
                          : "text-slate-300 hover:bg-white/5 hover:text-amber-300"
                      }`}
                    >
                      Car
                    </button>
                    <button
                      onClick={() => goto(`${vehiclesPath}?type=motorbike`)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-base font-light italic transition-colors ${
                        usesLightNavbar
                          ? "text-slate-600 hover:bg-slate-950/5"
                          : "text-slate-300 hover:bg-white/5 hover:text-amber-300"
                      }`}
                    >
                      Motorbike
                    </button>
                  </div>
                )}
              </div>

              {/* Services Dropdown */}
              <div>
                <button
                  onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                  className={`w-full flex items-center justify-between py-3 text-left text-lg font-medium transition-colors ${
                    usesLightNavbar
                      ? ["/airport-transfers", "/sgr-transfers", "/safaris", "/excursions"].some(p => location.pathname === p) ? "text-amber-600" : "text-slate-900 hover:text-amber-600"
                      : ["/airport-transfers", "/sgr-transfers", "/safaris", "/excursions"].some(p => location.pathname === p) ? "text-amber-300" : "text-slate-100 hover:text-amber-300"
                  }`}
                >
                  Services
                  <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${mobileServicesOpen ? "rotate-180" : ""}`} />
                </button>
                {mobileServicesOpen && (
                  <div className="pl-3 border-l mb-2 space-y-1">
                    {[
                      { key: "airportTransfers", path: "/airport-transfers", label: "Airport Transfers" },
                      { key: "sgrTransfers", path: "/sgr-transfers", label: "SGR Transfers" },
                      { key: "safaris", path: "/safaris", label: "Safaris" },
                      { key: "excursions", path: "/excursions", label: "Excursions" },
                    ].map((svc) => (
                      <button
                        key={svc.key}
                        onClick={() => goto(svc.path)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-base font-light italic transition-colors ${
                          usesLightNavbar
                            ? "text-slate-600 hover:bg-slate-950/5"
                            : "text-slate-300 hover:bg-white/5 hover:text-amber-300"
                        }`}
                      >
                        {svc.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* What to do Direct Link */}
              <button
                onClick={() => goto("/nearby")}
                className={`w-full text-left py-3 text-lg font-medium transition-colors ${
                  usesLightNavbar
                    ? location.pathname === "/nearby" ? "text-amber-600" : "text-slate-900 hover:text-amber-600"
                    : location.pathname === "/nearby" ? "text-amber-300" : "text-slate-100 hover:text-amber-300"
                }`}
              >
                What To Do
              </button>

              <div className={`my-4 border-t ${usesLightNavbar ? "border-slate-950/10" : "border-white/10"}`} />

              {/* WhatsApp */}
              <a
                href={whatsappBookingUrl("Hi Mum's Backpackers! I would like to make a booking.")}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-base font-semibold transition-all ${
                  usesLightNavbar
                    ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
: "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                }`}
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>

              <div className={`my-4 border-t ${usesLightNavbar ? "border-slate-950/10" : "border-white/10"}`} />

              {/* Book Your Stay */}
              <button
                onClick={() => goto("/stay")}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-base font-semibold transition-all ${
                  usesLightNavbar
                    ? "bg-slate-950 text-white hover:bg-slate-800"
: "bg-amber-500 text-slate-950 hover:bg-amber-600"
                }`}
              >
                <Calendar className="w-5 h-5" />
                Book Your Stay
</button>

            </div>
          </div>,
          document.body
        )}
      </div>
    </div>
    </nav>
  );
}
