import { PRICE_KOBO } from "@/lib/constants";

export type CurrencyCode =
  | "NGN"
  | "USD"
  | "GBP"
  | "EUR"
  | "CAD"
  | "AUD"
  | "GHS"
  | "ZAR";

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "NGN", symbol: "₦", label: "Nigerian Naira" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
  { code: "GHS", symbol: "GH₵", label: "Ghanaian Cedi" },
  { code: "ZAR", symbol: "R", label: "South African Rand" },
];

/** Base monthly price in kobo (₦20,000). */
export const BASE_PRICE_KOBO = PRICE_KOBO;
export const BASE_PRICE_NGN = PRICE_KOBO / 100;

/** Currencies Paystack can actually charge. */
export const PAYSTACK_SUPPORTED_CURRENCIES: CurrencyCode[] = [
  "NGN",
  "USD",
  "GBP",
  "EUR",
  "GHS",
  "ZAR",
];

export const COUNTRY_CURRENCY_SUGGESTIONS: Record<string, CurrencyCode> = {
  NG: "NGN",
  US: "USD",
  GB: "GBP",
  CA: "CAD",
  GH: "GHS",
  ZA: "ZAR",
};

export function suggestCurrencyForCountry(countryCode?: string | null): CurrencyCode {
  if (!countryCode) return "USD";
  const code = countryCode.toUpperCase().slice(0, 2);
  return COUNTRY_CURRENCY_SUGGESTIONS[code] ?? "USD";
}

/** Rates: 1 NGN expressed in the target currency (from open.er-api.com). */
export type ExchangeRates = Record<string, number>;

let cachedRates: ExchangeRates | null = null;
let cachedAt = 0;
const TTL_MS = 5 * 60 * 1000;

export async function getExchangeRates(): Promise<ExchangeRates> {
  if (cachedRates && Date.now() - cachedAt < TTL_MS) return cachedRates;
  const envRates = process.env.NEXT_PUBLIC_EXCHANGE_RATES;
  if (envRates) {
    try {
      cachedRates = JSON.parse(envRates) as ExchangeRates;
      cachedAt = Date.now();
      return cachedRates;
    } catch {
      // fall through
    }
  }
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/NGN", {
      cache: "no-store",
    });
    const json = (await res.json()) as { rates?: ExchangeRates };
    if (json?.rates) {
      cachedRates = json.rates;
      cachedAt = Date.now();
      return cachedRates;
    }
  } catch {
    // ignore
  }
  throw new Error("Could not load exchange rates.");
}

export function convertBaseAmountToCurrency(
  amountKobo: number,
  currency: string,
  rates: ExchangeRates,
): number {
  const ngnAmount = amountKobo / 100;
  const rate = rates[currency] ?? 1;
  return Math.round(ngnAmount * rate * 100) / 100;
}

export async function getDisplayPrice(currency: string) {
  const rates = await getExchangeRates();
  const info = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  const amount = convertBaseAmountToCurrency(BASE_PRICE_KOBO, currency, rates);
  return {
    currency: info.code,
    symbol: info.symbol,
    amount,
    formatted: `${info.symbol}${amount.toLocaleString()}`,
    monthly: true,
  };
}