"use client";

import { useEffect, useMemo, useState } from "react";
import { CURRENCIES, type CurrencyCode, getExchangeRates, convertBaseAmountToCurrency, suggestCurrencyForCountry, BASE_PRICE_KOBO } from "@/lib/currencies";

export function CurrencySelector({ basePriceKobo = BASE_PRICE_KOBO }: { basePriceKobo?: number }) {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [suggested, setSuggested] = useState<CurrencyCode>("NGN");

  useEffect(() => {
    const country = (navigator.language || "").split("-")[1] ?? "";
    const s = suggestCurrencyForCountry(country);
    setSuggested(s);
    setCurrency(s);
    getExchangeRates().then(setRates).catch(() => setRates(null));
  }, []);

  const info = CURRENCIES.find((c) => c.code === currency)!;
  const amount = useMemo(() => {
    if (!rates) return null;
    return convertBaseAmountToCurrency(basePriceKobo, currency, rates);
  }, [rates, currency, basePriceKobo]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs text-muted-2">
        <span>Suggested for your country: {suggested}</span>
        <span className="opacity-40">·</span>
        <span>Override below</span>
      </div>
      <div className="flex items-center gap-3">
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.label}
            </option>
          ))}
        </select>
        <span className="font-heading text-2xl font-bold text-foreground">
          {amount === null ? `${info.symbol}…` : `${info.symbol}${amount.toLocaleString()}`}
        </span>
        <span className="text-sm text-muted-2">/ month</span>
      </div>
    </div>
  );
}