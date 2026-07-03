import { createContext, useContext, useState, ReactNode } from "react";

export type CurrencyCode = "KES" | "USD" | "EUR" | "GBP";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  label: string;
  flag: string;
  rate: number;
}

export const CURRENCIES: Currency[] = [
  { code: "KES", symbol: "KES", label: "KES", flag: "🇰🇪", rate: 1 },
  { code: "USD", symbol: "$",   label: "USD $", flag: "🇺🇸", rate: 0.00769 },
  { code: "EUR", symbol: "€",   label: "EUR €", flag: "🇪🇺", rate: 0.00708 },
  { code: "GBP", symbol: "£",   label: "GBP £", flag: "🇬🇧", rate: 0.00608 },
];

interface CurrencyContextType {
  currency: Currency;
  setCurrencyCode: (code: CurrencyCode) => void;
  formatPrice: (kesAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>("KES");

  const currency = CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];

  const formatPrice = (kesAmount: number): string => {
    const converted = kesAmount * currency.rate;
    if (currencyCode === "KES") {
      return `KES ${Math.round(converted).toLocaleString()}`;
    }
    return `${currency.symbol}${Math.round(converted).toLocaleString()}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrencyCode, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
