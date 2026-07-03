import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import logoImg from "../../imports/logo.jpeg";
import { PROPERTIES } from "../data/properties";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";

function whatsappBookingUrl(text: string) {
  return `https://wa.me/254792850349?text=${encodeURIComponent(text)}`;
}

const otherLinkKeys = [
  { key: "stay", path: "/stay", label: "Stay" },
  { key: "nearby", path: "/nearby", label: "Nearby" },
  { key: "gallery", path: "/gallery", label: "Gallery" },
  { key: "aboutUs", path: "/about-us", label: "About Us" },
] as const;

const LANGUAGES = [
  { key: "en", label: "English", flag: "🇬🇧" },
  { key: "de", label: "Deutsch", flag: "🇩🇪" },
  { key: "fr", label: "Français", flag: "🇫🇷" },
  { key: "nl", label: "Nederlands", flag: "🇳🇱" },
  { key: "sw", label: "Swahili", flag: "🇰🇪" },
] as const;

export function Navbar() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [lang, setLang] = useState<string>(i18n.language || "en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stayMenuOpen, setStayMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const location = useLocation();
  const lightThemeRoutes = ["/about-us", "/privacy", "/terms", "/cookies"];
  const usesLightNavbar = lightThemeRoutes.some((route) => location.pathname.startsWith(route));

  const stayRef = useRef<HTMLDivElement>(null);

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
  const navTabBase = "text-sm font-medium transition-colors duration-200";

  return (
    <nav className="fixed inset-x-0 top-3 z-50 px-4 sm:px-5 pointer-events-none transition-all duration-300">
      <div className={`mx-auto max-w-3xl rounded-3xl border backdrop-blur-2xl shadow-2xl py-2 px-4 md:px-5 pointer-events-auto transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/95 border-amber-400/40 shadow-xl shadow-amber-500/30"
          : "bg-slate-950/20 border-amber-400/5 shadow-sm shadow-amber-500/5"
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => goto("/")} className="flex items-center gap-3 self-center md:self-auto group">
            <div className="relative">
              <img
                src={logoImg}
                alt="Mum's Backpackers"
                className="h-10 w-10 rounded-full object-cover border-2 border-amber-400/90 shadow-xl shadow-amber-400/20 transition-all"
              />
            </div>
            <span className="text-xl font-serif font-semibold tracking-tight text-white drop-shadow-[0_0_25px_rgba(255,165,0,0.75)] animate-pulse">
              Mum's Backpackers
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-100 flex-1 justify-center">
            
            {/* Stay Dropdown Container */}
            <div
              className="relative py-2"
              ref={stayRef}
              onMouseEnter={() => setStayMenuOpen(true)}
              onMouseLeave={() => setStayMenuOpen(false)}
            >
              <button
                className={`${navTabBase} inline-flex items-center gap-2 ${stayMenuOpen || isStayActive ? activeTabText : navTextColor} ${navHover}`}
                type="button"
              >
                Stay
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${stayMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {stayMenuOpen && (
                /* Tightened pt-1 to immediately display container under tab */
                <div className="absolute left-0 top-full pt-1 min-w-[210px] z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-950/95 text-white shadow-2xl shadow-slate-950/60 backdrop-blur-md overflow-hidden">
                    {/* py-0.5 tightly keeps upper/lower dropdown bounds compact */}
                    <div className="flex flex-col py-0.5">
                      {stayProperties.map((property) => (
                        <button
                          key={property.id}
                          onClick={() => {
                            goto(`/property/${property.id}`);
                            setStayMenuOpen(false);
                          }}
                          /* Lowered py-2 down to py-1 for an ultra tight layout height */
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

            {otherLinkKeys.filter((link) => link.key !== "stay").map((link) => (
              <button
                key={link.key}
                onClick={() => goto(link.path)}
                className={`${navTabBase} ${location.pathname === link.path ? activeTabText : navTextColor} ${navHover}`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 justify-end w-full md:w-auto">
            <Link
              to="/stay"
              className="hidden md:inline-flex items-center justify-center text-sm font-medium bg-amber-500 text-slate-950 px-5 py-2 rounded-full hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Book Your Stay
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded transition-colors ${linkColor}`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className={`md:hidden border-t backdrop-blur-lg ${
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