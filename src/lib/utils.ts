import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(kobo: number, options: { compact?: boolean; decimals?: boolean } = {}) {
  const naira = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: options.decimals ? 2 : 0,
    notation: options.compact ? "compact" : "standard",
  }).format(naira);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-NG").format(value);
}

export function formatDate(value: string | Date | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  return formatDate(value, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en-NG", { numeric: "auto" });
  const thresholds: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  for (const [unit, secondsInUnit] of thresholds) {
    if (Math.abs(seconds) >= secondsInUnit || unit === "second") {
      return formatter.format(Math.round(seconds / secondsInUnit), unit);
    }
  }
  return "";
}

export function ageFromDob(dob: string | Date | null | undefined) {
  if (!dob) return null;
  const date = typeof dob === "string" ? new Date(`${dob.slice(0, 10)}T00:00:00Z`) : dob;
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - date.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < date.getUTCDate())) {
    age -= 1;
  }
  return age;
}

export function isAdult(dob: string | Date | null | undefined, minAge = 18) {
  const age = ageFromDob(dob);
  return age !== null && age >= minAge && age < 120;
}

export function getInitials(name: string | null | undefined) {
  if (!name) return "A";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "A";
}

export function truncate(value: string, length = 120) {
  if (value.length <= length) return value;
  return `${value.slice(0, length - 1).trimEnd()}…`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function safeNextPath(value: string | null | undefined, fallback = "/app") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

/**
 * Phone normalisation. Supports Nigerian local formats and international E.164
 * numbers (including US/Canada +1, UK +44, France +33, Nigeria +234).
 */
export function normalizePhone(input: string) {
  const raw = input.trim().replace(/[^\d+]/g, "");
  if (!raw) return "";

  // Already international (+...) or 00-prefixed international.
  if (raw.startsWith("+")) {
    return `+${raw.slice(1).replace(/\D/g, "")}`;
  }
  if (raw.startsWith("00")) {
    return `+${raw.slice(2).replace(/\D/g, "")}`;
  }

  const digits = raw.replace(/\D/g, "");

  // Nigerian local formats: 0803..., 803...
  if (digits.startsWith("0") && digits.length === 11) return `+234${digits.slice(1)}`;
  if (/^[789][01]\d{8}$/.test(digits)) return `+234${digits}`;
  if (digits.startsWith("234") && digits.length === 13) return `+${digits}`;

  // Known supported international country codes without a leading +.
  if (digits.startsWith("1") && digits.length === 11) return `+${digits}`; // US/CA
  if (digits.startsWith("44") && digits.length >= 12 && digits.length <= 13) return `+${digits}`; // UK
  if (digits.startsWith("33") && digits.length >= 11 && digits.length <= 12) return `+${digits}`; // FR
  if (digits.startsWith("234") && digits.length >= 13) return `+${digits}`;

  // Fallback: treat as international if it looks plausible.
  return `+${digits}`;
}

export function isValidPhone(input: string) {
  const normalized = normalizePhone(input);
  // Nigeria
  if (/^\+234[789][01]\d{8}$/.test(normalized)) return true;
  // US / Canada (NANP)
  if (/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(normalized)) return true;
  // UK (mobile/landline ranges vary; accept common E.164 lengths)
  if (/^\+44\d{9,10}$/.test(normalized)) return true;
  // France
  if (/^\+33[1-9]\d{8}$/.test(normalized)) return true;
  // Generic E.164 fallback for other supported international numbers.
  return /^\+[1-9]\d{7,14}$/.test(normalized);
}

/** @deprecated Use normalizePhone */
export function normalizeNigerianPhone(input: string) {
  return normalizePhone(input);
}

/** @deprecated Use isValidPhone */
export function isValidNigerianPhone(input: string) {
  return isValidPhone(input);
}

export function maskPhone(phone: string | null | undefined) {
  if (!phone) return "";
  return `${phone.slice(0, 6)}•••${phone.slice(-2)}`;
}

/** Approximate distance bands — exact locations are never exposed. */
export function distanceBand(km: number | null | undefined) {
  if (km === null || km === undefined || Number.isNaN(km)) return null;
  if (km < 3) return "Under 3 km";
  if (km < 8) return "3–8 km";
  if (km < 15) return "8–15 km";
  if (km < 30) return "15–30 km";
  return "30+ km";
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return earthRadius * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function absoluteUrl(path = "") {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://abujaconnectspot.com").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function sanitizeText(value: string, maxLength = 4000) {
  return value
    .replace(/\u0000/g, "")
    .replace(/[<>]/g, (c) => (c === "<" ? "‹" : "›"))
    .trim()
    .slice(0, maxLength);
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function toIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

/** Accepts ISO strings or Date; returns a Date at least 18 years ago. */
export function latestAllowedDob(minAge = 18) {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() - minAge);
  return toIsoDate(date);
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isExternalUrl(url: string) {
  return /^https?:\/\//i.test(url);
}
