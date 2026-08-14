import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Globe, ChevronDown, Bot, Send, MessageCircle, ChevronRight, Calendar, Mic, MicOff, Sparkles, ShoppingBag, MapPin, Phone, HelpCircle, Star, Users } from "lucide-react";

// --- DATA & ASSETS IMPORTS ---
import logoImg from "../../imports/logo.jpeg";
import { PROPERTIES, type Property } from "../data/properties";
import { processQuery, RAGResponse } from "../services/ragPipeline";
import { getOrCreateSession, getSession } from "../services/conversationMemory";

// ==========================================
// 1. CONFIGURATION
// ==========================================
const WELCOME_MESSAGE = `👋 **Hello! I'm Diani AI Concierge.**

I'm your personal Diani Beach travel assistant. I can help you with:

🏡 **Find Accommodation** — Villas, cottages, apartments & hotels
🌴 **Plan Your Trip** — Custom itineraries & activities
🚗 **Arrange Transfers** — Airport, SGR, vehicle rentals
🦁 **Book Safaris** — Tsavo, Shimba Hills, Maasai Mara
🐬 **Plan Excursions** — Dhow trips, snorkeling, kitesurfing

**Just ask me anything about Diani Beach!**`;

const QUICK_PROMPTS = [
  { label: "Find Accommodation", value: "I need accommodation for 2 people, budget under KES 15,000" },
  { label: "Plan My Trip", value: "Plan a 3 day trip to Diani" },
  { label: "Family Vacation", value: "I need a family vacation for 6 people with a pool" },
  { label: "Honeymoon Escape", value: "I want a honeymoon escape, luxury budget" },
  { label: "Budget Stays", value: "What's the cheapest accommodation?" },
  { label: "Things To Do", value: "What activities can I do in Diani?" },
];

const LANGUAGES = [
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "FR", label: "Français", flag: "🇫🇷" },
  { code: "DE", label: "Deutsch", flag: "🇩🇪" },
  { code: "SW", label: "Kiswahili", flag: "🇰🇪" },
];

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
  actions?: { label: string; kind: string; propertyId?: number; propertyName?: string }[];
};

// ==========================================
// 2. FLOATING WIDGET COMPONENT
// ==========================================
export function DianiAIConciergeWidget() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [currentLang, setCurrentLang] = useState("EN");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize session on first open
  useEffect(() => {
    if (open && !sessionId) {
      const session = getOrCreateSession();
      setSessionId(session.sessionId);
    }
  }, [open, sessionId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [messages, isTyping, open]);

  // Voice recognition setup
  useEffect(() => {
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = currentLang === "SW" ? "sw-KE" : currentLang === "DE" ? "de-DE" : currentLang === "FR" ? "fr-FR" : "en-US";
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        // Auto-send after voice input
        setTimeout(() => send(transcript), 200);
      };
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, [currentLang]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.abort();
      setIsListening(false);
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = currentLang === "SW" ? "sw-KE" : currentLang === "DE" ? "de-DE" : currentLang === "FR" ? "fr-FR" : "en-US";
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  }, [isListening, currentLang]);

  const send = useCallback((text: string) => {
    const userMsg = (text || input).trim();
    if (!userMsg) return;
    setInput("");
    setShowQuickPrompts(false);
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsTyping(true);

    // Simulate processing delay
    setTimeout(() => {
      try {
        const response = processQuery(userMsg, sessionId);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: response.text,
            actions: response.actions,
          },
        ]);
        // Update session id
        if (response.sessionId && response.sessionId !== sessionId) {
          setSessionId(response.sessionId);
        }
      } catch (e) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "I apologize, but I encountered an error. Please try again or contact us on WhatsApp at +254 792 850 349.",
          },
        ]);
      }
      setIsTyping(false);
    }, 800 + Math.random() * 400);
  }, [input, sessionId]);

  const handleAction = useCallback((action: { label: string; kind: string; propertyId?: number; propertyName?: string }) => {
    if (action.kind === "view_property" && action.propertyId) {
      navigate(`/property/${action.propertyId}`);
      setOpen(false);
    } else if (action.kind === "view_property" && action.propertyName === "All") {
      navigate("/stay");
      setOpen(false);
    } else if (action.kind === "view_property" && action.propertyName === "Nearby") {
      navigate("/nearby");
      setOpen(false);
    } else if (action.kind === "view_property" && action.propertyName === "Map") {
      navigate("/map");
      setOpen(false);
    } else if (action.kind === "whatsapp" || action.label?.includes("WhatsApp") || action.label?.includes("whatsapp")) {
      window.open(`https://wa.me/254792850349?text=${encodeURIComponent("Hi Diani Concierge! I need assistance with my booking.")}`, "_blank");
    } else if (action.kind === "check_availability") {
      if (action.propertyId) {
        const prop = PROPERTIES.find(p => p.id === action.propertyId);
        if (prop) {
          window.dispatchEvent(new CustomEvent("openBookingModal", {
            detail: {
              propertyName: prop.name,
              roomType: prop.type,
              price: `KES ${prop.price.toLocaleString()} / night`,
            },
          }));
        }
      } else {
        window.open(`https://wa.me/254792850349?text=${encodeURIComponent("Hi! I'd like to check availability.")}`, "_blank");
      }
    }
  }, [navigate]);

  const handleQuickPrompt = useCallback((value: string) => {
    send(value);
  }, [send]);

  const handleLanguageChange = useCallback((code: string) => {
    setCurrentLang(code);
    setShowLangMenu(false);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: code === "EN" 
          ? `Language changed to English. How can I help you?`
          : code === "FR"
            ? `Langue changée en français. Comment puis-je vous aider ?`
            : code === "DE"
              ? `Sprache auf Deutsch geändert. Wie kann ich Ihnen helfen?`
              : code === "SW"
                ? `Lugha imebadilishwa hadi Kiswahili. Nikusaidieje?`
                : `Language changed. How can I help you?`,
      },
    ]);
  }, []);

  const isHomePage = useMemo(() => window.location.pathname === "/", []);

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="group flex items-center gap-3 bg-[#0B151F] border border-[#c9a84c]/30 hover:border-[#c9a84c]/60 text-white px-4 py-3 rounded-full shadow-2xl transition-all hover:shadow-[#c9a84c]/10 hover:shadow-lg"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#c9a84c] to-[#e5c158] flex items-center justify-center shadow-md relative">
            <Bot className="w-5 h-5 text-[#0B151F]" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 border-2 border-[#0B151F] rounded-full"></span>
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-[11px] font-bold text-white leading-none">Diani Concierge</div>
            <div className="text-[9px] text-stone-500 mt-0.5">AI Travel Assistant</div>
          </div>
        </button>
      ) : (
        <div className="w-[380px] max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-black/10 overflow-hidden flex flex-col" style={{ maxHeight: "calc(100vh - 120px)" }}>
          {/* HEADER */}
          <div className="bg-[#0B151F] text-white px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#c9a84c] flex items-center justify-center text-[#0B151F] font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm leading-tight">Diani AI Concierge</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-[10px] text-white/60">Online · Ask anything about Diani</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* Language selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[10px] font-bold transition"
                >
                  {currentLang}
                </button>
                {showLangMenu && (
                  <div className="absolute top-full right-0 mt-1 bg-[#0B151F] border border-white/10 rounded-xl p-1 shadow-xl min-w-[130px] z-50">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        onClick={() => handleLanguageChange(l.code)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 transition ${
                          currentLang === l.code ? "bg-[#c9a84c]/20 text-[#c9a84c]" : "text-white/70 hover:bg-white/5"
                        }`}
                      >
                        <span>{l.flag}</span>
                        <span>{l.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
                <X className="w-3.5 h-3.5 text-white/70" />
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#fdf8f0]" style={{ minHeight: "200px", maxHeight: "400px" }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  m.role === "assistant" ? "bg-[#c9a84c] text-[#0B151F]" : "bg-[#0B151F] text-white"
                }`}>
                  {m.role === "assistant" ? <Bot className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                </div>
                <div className={`max-w-[88%] space-y-2 ${
                  m.role === "user" ? "items-end" : ""
                }`}>
                  <div className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-line ${
                    m.role === "assistant"
                      ? "bg-white border border-stone-200 text-stone-800 rounded-tl-none shadow-sm"
                      : "bg-[#0B151F] text-white rounded-tr-none"
                  }`}>
                    {/* Render markdown-like bold text */}
                    {m.content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
                      if (part.startsWith("**") && part.endsWith("**")) {
                        return <strong key={idx} className="font-bold text-[#c9a84c]">{part.slice(2, -2)}</strong>;
                      }
                      // Render bullet points
                      const lines = part.split("\n");
                      return lines.map((line, li) => {
                        if (line.trim().startsWith("•") || line.trim().startsWith("-")) {
                          return <div key={`${idx}-${li}`} className="pl-2 text-stone-600">• {line.trim().slice(1).trim()}</div>;
                        }
                        return <span key={`${idx}-${li}`}>{line}{li < lines.length - 1 ? <br /> : ""}</span>;
                      });
                    })}
                  </div>

                  {/* Action buttons */}
                  {m.actions && m.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.actions.map((a, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleAction(a)}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                            a.kind === "whatsapp"
                              ? "bg-green-500 text-white hover:bg-green-600"
                              : a.kind === "check_availability"
                                ? "bg-blue-500 text-white hover:bg-blue-600"
                                : "bg-[#c9a84c] text-[#0B151F] hover:bg-[#d4b356]"
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-[#c9a84c] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#0B151F]" />
                </div>
                <div className="bg-white border border-stone-200 px-4 py-3 rounded-xl rounded-tl-none shadow-sm flex gap-1 items-center">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full bg-[#c9a84c] animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quick prompts (shown at start) */}
            {showQuickPrompts && messages.length <= 2 && (
              <div className="mt-3">
                <p className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider mb-2">Quick Questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp.value}
                      onClick={() => handleQuickPrompt(qp.value)}
                      className="text-[10px] bg-white border border-stone-200 hover:border-[#c9a84c] hover:bg-[#c9a84c]/5 text-stone-600 px-2.5 py-1.5 rounded-lg transition-all"
                    >
                      {qp.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* INPUT AREA */}
          <div className="p-3 bg-white border-t border-stone-100 shrink-0">
            <div className="flex gap-2">
              {/* Voice input button */}
              <button
                onClick={toggleListening}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0 ${
                  isListening
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                }`}
                title={isListening ? "Stop listening" : "Voice input"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder={currentLang === "FR" ? "Posez votre question..." : currentLang === "DE" ? "Stellen Sie Ihre Frage..." : currentLang === "SW" ? "Uliza swali lako..." : "Ask me anything about Diani..."}
                className="flex-1 border border-stone-200 text-xs px-3 py-2.5 rounded-xl bg-[#fdf8f0] text-stone-800 placeholder-stone-400 outline-none focus:border-[#c9a84c] focus:ring-1 focus:ring-[#c9a84c]/20 transition-all"
              />
              <button
                onClick={() => send(input)}
                disabled={!input.trim() || isTyping}
                className="bg-[#c9a84c] hover:bg-[#b8963e] disabled:opacity-40 disabled:cursor-not-allowed text-[#0B151F] w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom hints */}
            <div className="flex items-center justify-between mt-1.5 px-1">
              <span className="text-[8px] text-stone-400">
                Powered by Diani Knowledge Base
              </span>
              <button
                onClick={() => {
                  setMessages([{ role: "assistant", content: WELCOME_MESSAGE }]);
                  setShowQuickPrompts(true);
                  const session = getOrCreateSession();
                  setSessionId(session.sessionId);
                }}
                className="text-[8px] text-[#c9a84c] font-semibold hover:underline"
              >
                Reset Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. EXPORTED ALIAS
// ==========================================
export { DianiAIConciergeWidget as AskDianiFloatingWidget };
