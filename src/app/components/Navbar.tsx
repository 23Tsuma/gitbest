import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Globe, Menu, MessageCircle, X } from "lucide-react";
import logoImg from "../../imports/logo.jpeg";
import { PROPERTIES } from "../data/properties";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

function whatsappBookingUrl(text: string) {
  return `https://wa.me/254792850349?text=${encodeURIComponent(text)}`;
}

const otherLinkKeys = [
  { key: "stay", path: "/stay", label: "Stay" },
  { key: "nearby", path: "/nearby", label: "Nearby" },
  { key: "gallery", path: "/gallery", label: "Gallery" },
  { key: "airportTransfers", path: "/airport-transfers", label: "Airport Transfers" },
  { key: "sgrTransfers", path: "/sgr-transfers", label: "SGR Transfers" },
  { key: "safaris", path: "/safaris", label: "Safaris" },
  { key: "excursions", path: "/excursions", label: "Excursions" },
  { key: "aboutUs", path: "/about-us", label: "About Us" },
] as const;

const LANGUAGES = [
  { key: "en", label: "En", native: "English", flag: "🇬🇧" },
  { key: "de", label: "De", native: "Germany", flag: "🇩🇪" },
  { key: "nl", label: "Nl", native: "Dutch", flag: "🇳🇱" },
  { key: "fr", label: "Fr", native: "French", flag: "🇫🇷" },
  { key: "pt", label: "Pt", native: "Portuguese", flag: "🇵🇹" },
] as const;

export function Navbar() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [lang, setLang] = useState<string>(i18n.language || "en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stayMenuOpen, setStayMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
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
    setStayMenuOpen(false);
    setServicesMenuOpen(false);
    setLangMenuOpen(false);
  }, [location.pathname]);

  const handleLangChange = (key: string) => {
    setLang(key);
    i18n.changeLanguage(key);
  };

  const goto = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const stayProperties = PROPERTIES;
  const isStayActive = location.pathname === "/stay" || location.pathname.startsWith("/property/");

  const navTextColor = "text-slate-200";
  const activeTabText = "text-white";
  const navHover = "hover:text-amber-300";
  const linkColor = usesLightNavbar ? "text-slate-950 hover:bg-slate-100/20" : "text-slate-100 hover:bg-white/10";
  const navTabBase = "text-[15px] font-medium transition-colors duration-200";

  return (
      <nav className="fixed inset-x-0 top-3 z-50 px-4 sm:px-5 transition-all duration-300">
      <div className={`mx-auto max-w-6xl rounded-full border backdrop-blur-2xl shadow-2xl py-2 px-4 md:px-6 pointer-events-auto transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/95 border-amber-400/40 shadow-xl shadow-amber-500/30"
          : (location.pathname === "/")
            ? "bg-slate-950/0 border-amber-400/0 shadow-none"
            : "bg-slate-950/20 border-amber-400/5 shadow-sm shadow-amber-500/5"
      }`}>
        {/* 3-Column Grid Structure for Desktop, Flex-between on Mobile */}
        <div className="flex md:grid md:grid-cols-12 items-center justify-between gap-3">
          
          {/* COLUMN 1: BRAND LOGO & TITLE (Left-most) */}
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

          {/* COLUMN 2: MAIN TABS (Center) */}
          <div className="hidden md:flex md:col-span-6 items-center justify-center gap-6 text-sm font-medium text-slate-100 whitespace-nowrap">

            {/* Stay Dropdown Container */}
            <div
              className="relative py-1"
              onMouseEnter={() => setStayMenuOpen(true)}
              onMouseLeave={() => setStayMenuOpen(false)}
            >

              <button
                className={`${navTabBase} inline-flex items-center gap-1.5 ${stayMenuOpen || isStayActive ? activeTabText : navTextColor} ${navHover}`}
                type="button"
              >
                Stay
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${stayMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {stayMenuOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 min-w-[210px] z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden">
                    <div className="flex flex-col py-0.5">
                      {stayProperties.map((property) => (
                        <button
                          key={property.id}
                          onClick={() => {
                            goto(`/property/${property.id}`);
                            setStayMenuOpen(false);
                          }}
                          className="text-left px-3.5 py-1 text-[13px] font-sans font-light italic tracking-wide text-slate-200 transition-all duration-150 hover:bg-amber-500/10 hover:text-amber-300 block w-full truncate"
                        >
                          {property.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Services Dropdown */}
            <div
              className="relative py-1"
              onMouseEnter={() => {
                setStayMenuOpen(false);
                setServicesMenuOpen(true);
              }}
              onMouseLeave={() => {
                setServicesMenuOpen(false);
              }}
            >
              <button
                className={`${navTabBase} inline-flex items-center gap-1.5 ${
                  ["/airport-transfers", "/sgr-transfers", "/safaris", "/excursions"].some(
                    (p) => location.pathname === p
                  )
                    ? activeTabText
                    : navTextColor
                } ${navHover}`}
                type="button"
              >
                Services
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {servicesMenuOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1 min-w-[220px] z-[60]">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden hidden md:block">
                    <div className="flex flex-col py-0.5">
                      {[
                        { path: "/airport-transfers", label: "Airport Transfers" },
                        { path: "/sgr-transfers", label: "SGR Transfers" },
                        { path: "/safaris", label: "Safaris" },
                        { path: "/excursions", label: "Excursions" },
                      ].map((link) => (
                        <button
                          key={link.path}
                          onClick={() => goto(link.path)}
                          className={`text-left px-3.5 py-1 text-[13px] font-sans font-light italic tracking-wide text-slate-200 transition-all duration-150 hover:bg-amber-500/10 hover:text-amber-300 block w-full truncate ${
                            location.pathname === link.path ? "text-white" : ""
                          }`}
                        >
                          {link.label}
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

          {/* COLUMN 3: ACTIONS BUTTONS (Right-most) */}
          <div className="flex md:col-span-3 items-center justify-end gap-2.5 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Select language"
                  className={`hidden md:inline-flex items-center justify-center gap-1 text-[12px] font-medium px-2.5 py-1.5 rounded-full transition-colors whitespace-nowrap border ${
                    usesLightNavbar
                      ? "border-slate-950/15 text-slate-950 hover:bg-slate-950/5"
                      : "border-white/15 text-white hover:bg-white/10"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  {LANGUAGES.find((l) => l.key === lang)?.label ?? "En"}
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className={`min-w-[180px] ${
                  usesLightNavbar ? "bg-white text-slate-950" : "bg-slate-900 text-white border-slate-700"
                }`}
              >
                <DropdownMenuLabel className="opacity-70 text-xs">Language</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LANGUAGES.map((l) => (
                  <DropdownMenuItem
                    key={l.key}
                    onSelect={() => handleLangChange(l.key)}
                    className={`flex items-center justify-between gap-3 cursor-pointer ${
                      lang === l.key
                        ? usesLightNavbar
                          ? "bg-slate-950/10"
                          : "bg-white/10"
                        : ""
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base leading-none">{l.flag}</span>
                      <span className="font-medium">{l.native}</span>
                    </span>
                    <span className="text-xs opacity-60">{l.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Right-most single button group: WhatsApp + Book Your Stay */}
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


            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded transition-colors ${linkColor}`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className={`md:hidden border-t backdrop-blur-lg mt-2 ${
            usesLightNavbar
              ? "border-white/20 bg-white/80"
              : "border-slate-800/40 bg-slate-900/85"
          }`}>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-2">
              {otherLinkKeys.map((link) => (
                <button
                  key={link.key}
                  onClick={() => goto(link.path)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.path
                      ? usesLightNavbar
                        ? "bg-slate-950/10 text-slate-950"
                        : "bg-white/10 text-white"
                      : usesLightNavbar
                        ? "text-slate-700 hover:bg-slate-950/5"
                        : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </button>
              ))}

              <div className={`my-3 border-t ${usesLightNavbar ? "border-slate-950/10" : "border-white/10"}`} />

              <div className="space-y-2">
                <div className="px-4 py-2 text-xs font-semibold opacity-60">Languages</div>
                <div className="grid grid-cols-3 gap-2 px-2">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.key}
                      onClick={() => handleLangChange(l.key)}
                      className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                        lang === l.key
                          ? usesLightNavbar
                            ? "bg-slate-950 text-white"
                            : "bg-white text-slate-950"
                          : usesLightNavbar
                            ? "bg-slate-950/5 text-slate-700 hover:bg-slate-950/10"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {l.flag} {l.key.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`my-3 border-t ${usesLightNavbar ? "border-slate-950/10" : "border-white/10"}`} />

              <button
                onClick={() => goto("/stay")}
                className={`w-full px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  usesLightNavbar
                    ? "bg-slate-950 text-white hover:bg-slate-800"
                    : "bg-amber-500 text-slate-950 hover:bg-amber-600"
                }`}
              >
                Book Now
              </button>

              <a
                href={whatsappBookingUrl("Hi Mum's Backpackers! I would like to make a booking.")}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full px-4 py-3 rounded-lg text-sm font-semibold transition-all text-center block ${
                  usesLightNavbar
                    ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                    : "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                }`}
              >
                WhatsApp Booking
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}