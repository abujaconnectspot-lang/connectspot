import { describe, expect, it } from "vitest";
import {
  ageFromDob,
  cn,
  distanceBand,
  formatNaira,
  formatNumber,
  getInitials,
  haversineKm,
  isAdult,
  isValidNigerianPhone,
  latestAllowedDob,
  normalizeNigerianPhone,
  pluralize,
  safeNextPath,
  sanitizeText,
  slugify,
  truncate,
} from "@/lib/utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-white", false && "hidden", "font-bold")).toBe("text-white font-bold");
  });
});

describe("number/currency formatting", () => {
  it("formats kobo as naira", () => {
    expect(formatNaira(2_000_000)).toContain("20,000");
    expect(formatNaira(5_500_000)).toContain("55,000");
  });

  it("formats grouped numbers", () => {
    expect(formatNumber(1_234_567)).toBe("1,234,567");
  });

  it("pluralizes with the count", () => {
    expect(pluralize(1, "member")).toBe("1 member");
    expect(pluralize(2, "match", "matches")).toBe("2 matches");
  });
});

describe("age helpers", () => {
  it("computes age from a date of birth", () => {
    expect(ageFromDob("2000-01-01")).toBeTypeOf("number");
    expect(ageFromDob(null)).toBeNull();
    expect(ageFromDob("not-a-date")).toBeNull();
  });

  it("enforces the 18+ boundary and a sane upper bound", () => {
    expect(isAdult("2000-01-01")).toBe(true);
    expect(isAdult("2020-01-01")).toBe(false);
    expect(isAdult("1900-01-01")).toBe(false);
    expect(isAdult(null)).toBe(false);
  });

  it("returns an ISO date that is at least 18 years ago", () => {
    const dob = latestAllowedDob();
    expect(dob).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(isAdult(dob)).toBe(true);
  });
});

describe("Nigerian phone helpers", () => {
  it("normalises local, national and international formats", () => {
    expect(normalizeNigerianPhone("0803 123 4567")).toBe("+2348031234567");
    expect(normalizeNigerianPhone("8031234567")).toBe("+2348031234567");
    expect(normalizeNigerianPhone("+234 803 123 4567")).toBe("+2348031234567");
    expect(normalizeNigerianPhone("2348031234567")).toBe("+2348031234567");
  });

  it("validates real Nigerian mobile prefixes", () => {
    expect(isValidNigerianPhone("08031234567")).toBe(true);
    expect(isValidNigerianPhone("07031234567")).toBe(true);
    expect(isValidNigerianPhone("09091234567")).toBe(true);
    expect(isValidNigerianPhone("0123456789")).toBe(false);
    expect(isValidNigerianPhone("0803123")).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("allows same-origin absolute paths", () => {
    expect(safeNextPath("/app/discover")).toBe("/app/discover");
  });

  it("rejects protocol-relative, backslash and absolute URLs", () => {
    expect(safeNextPath("//evil.example")).toBe("/app");
    expect(safeNextPath("/\\evil.example")).toBe("/app");
    expect(safeNextPath("https://evil.example")).toBe("/app");
    expect(safeNextPath(null)).toBe("/app");
    expect(safeNextPath("", "/fallback")).toBe("/fallback");
  });
});

describe("location privacy helpers", () => {
  it("returns approximate distance bands, never exact values", () => {
    expect(distanceBand(2.9)).toBe("Under 3 km");
    expect(distanceBand(3)).toBe("3–8 km");
    expect(distanceBand(7.9)).toBe("3–8 km");
    expect(distanceBand(8)).toBe("8–15 km");
    expect(distanceBand(15)).toBe("15–30 km");
    expect(distanceBand(30)).toBe("30+ km");
    expect(distanceBand(null)).toBeNull();
    expect(distanceBand(Number.NaN)).toBeNull();
  });

  it("computes haversine distance", () => {
    expect(haversineKm(9.08, 7.49, 9.08, 7.49)).toBeCloseTo(0, 5);
    const distance = haversineKm(9.086, 7.495, 9.078, 7.476);
    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(5);
  });
});

describe("text helpers", () => {
  it("escapes angle brackets and trims", () => {
    expect(sanitizeText("  <b>hi</b>  ")).toBe("‹b›hi‹/b›");
    expect(sanitizeText("abc\u0000def")).toBe("abcdef");
    expect(sanitizeText("0123456789", 5)).toBe("01234");
  });

  it("slugifies labels", () => {
    expect(slugify("Hello, World!")).toBe("hello-world");
    expect(slugify("  Multiple   spaces  ")).toBe("multiple-spaces");
  });

  it("builds initials and truncates safely", () => {
    expect(getInitials("Ada Obi")).toBe("AO");
    expect(getInitials(null)).toBe("A");
    expect(truncate("hello world", 8)).toBe("hello w…");
    expect(truncate("short", 20)).toBe("short");
  });
});
