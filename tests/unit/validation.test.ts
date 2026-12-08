import { describe, expect, it } from "vitest";
import {
  dobSchema,
  faqSchema,
  messageSchema,
  phoneSchema,
  preferencesSchema,
  storySchema,
  successStorySchema,
} from "@/lib/validation";

describe("phoneSchema", () => {
  it("accepts Nigerian mobile formats", () => {
    expect(phoneSchema.parse("08031234567")).toBe("08031234567");
    expect(phoneSchema.parse("+234 803 123 4567")).toBe("+234 803 123 4567");
  });

  it("rejects landlines and short numbers", () => {
    expect(phoneSchema.safeParse("0123456789").success).toBe(false);
    expect(phoneSchema.safeParse("0803123").success).toBe(false);
  });
});

describe("dobSchema", () => {
  it("accepts an adult date of birth", () => {
    expect(dobSchema.safeParse("2000-01-01").success).toBe(true);
  });

  it("rejects minors and malformed dates", () => {
    expect(dobSchema.safeParse("2020-01-01").success).toBe(false);
    expect(dobSchema.safeParse("01-01-2000").success).toBe(false);
    expect(dobSchema.safeParse("2000-13-40").success).toBe(false);
  });
});

describe("preferencesSchema", () => {
  it("applies sensible defaults", () => {
    const parsed = preferencesSchema.parse({ age_min: 25, age_max: 35 });
    expect(parsed.areas).toEqual([]);
    expect(parsed.intents).toEqual([]);
    expect(parsed.verified_only).toBe(false);
    expect(parsed.distance_km).toBe(50);
  });

  it("rejects an inverted age range", () => {
    expect(preferencesSchema.safeParse({ age_min: 40, age_max: 30 }).success).toBe(false);
  });

  it("rejects an unknown area", () => {
    expect(
      preferencesSchema.safeParse({ age_min: 25, age_max: 35, areas: ["Atlantis"] }).success,
    ).toBe(false);
  });
});

describe("messageSchema", () => {
  it("requires a body or an image", () => {
    expect(messageSchema.safeParse({}).success).toBe(false);
    expect(messageSchema.safeParse({ body: "   " }).success).toBe(false);
    expect(messageSchema.safeParse({ body: "hello" }).success).toBe(true);
    expect(messageSchema.safeParse({ image_path: "user/photo.webp" }).success).toBe(true);
  });

  it("caps message length", () => {
    expect(messageSchema.safeParse({ body: "a".repeat(2001) }).success).toBe(false);
  });
});

describe("storySchema", () => {
  const valid = {
    title: "A useful guide",
    slug: "a-useful-guide",
    excerpt: "A short, accurate summary of the article.",
    content: "x".repeat(100),
    category: "Safety",
    author_name: "Editorial team",
    status: "draft" as const,
  };

  it("accepts a well-formed story", () => {
    expect(storySchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an invalid slug", () => {
    expect(storySchema.safeParse({ ...valid, slug: "Not A Slug" }).success).toBe(false);
  });
});

describe("successStorySchema", () => {
  const valid = {
    couple_names: "Ada & Obi",
    story: "They met in Abuja and stayed in touch. A real story needs consent.",
    consent_reference: "signed-consent-2026-03-01.pdf",
  };

  it("requires a consent reference", () => {
    expect(successStorySchema.safeParse({ ...valid, consent_reference: "" }).success).toBe(false);
    expect(successStorySchema.safeParse(valid).success).toBe(true);
  });

  it("defaults published to false", () => {
    const parsed = successStorySchema.parse(valid);
    expect(parsed.published).toBe(false);
  });
});

describe("faqSchema", () => {
  it("coerces position and clamps it to a sane range", () => {
    const parsed = faqSchema.parse({
      question: "How does billing work?",
      answer: "Billing is handled by Paystack and can be cancelled at any time.",
      category: "Billing",
      position: "3",
    });
    expect(parsed.position).toBe(3);
    expect(faqSchema.safeParse({
      question: "How does billing work?",
      answer: "Billing is handled by Paystack and can be cancelled at any time.",
      category: "Billing",
      position: 5000,
    }).success).toBe(false);
  });
});
