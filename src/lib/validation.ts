import { z } from "zod";
import {
  AREA_NAMES,
  GENDERS,
  INTENTS,
  INTERESTS,
  RELIGIONS,
  EDUCATION_LEVELS,
  REPORT_REASONS,
  MIN_AGE,
} from "@/lib/constants";
import { isValidPhone, isAdult, sanitizeText } from "@/lib/utils";
import { COUNTRIES, getStates, getAreasForState } from "@/lib/locations";

const genderValues = GENDERS.map((item) => item.value) as [string, ...string[]];
const intentValues = INTENTS.map((item) => item.value) as [string, ...string[]];
const reportValues = REPORT_REASONS.map((item) => item.value) as [string, ...string[]];

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, `${label} is too short.`)
    .max(max, `${label} is too long.`);

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter your phone number.")
  .refine(
    (value) => isValidPhone(value),
    "Enter a valid phone number with country code (e.g. +234, +1, +44, +33).",
  );

export const dobSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD.")
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()), "Enter a real date.")
  .refine((value) => isAdult(value, MIN_AGE), "You must be at least 18 years old to join.");

const areaSchema = z
  .string()
  .refine((value) => (AREA_NAMES as readonly string[]).includes(value), "Choose a valid Abuja neighbourhood.");

const countrySchema = z.string().refine((value) => COUNTRIES.some((c) => c.name === value), "Choose a valid country.");
const stateSchema = (country: string) =>
  z.string().refine((value) => getStates(country).some((s) => s.name === value), "Choose a valid state / region.");
const citySchema = (state: string) =>
  z.string().refine((value) => getAreasForState(state).some((a) => a.name === value), "Choose a valid city / neighbourhood.");

const interestSchema = z
  .string()
  .refine((value) => (INTERESTS as readonly string[]).includes(value), "Choose a valid interest.");

const religionSchema = z
  .string()
  .refine((value) => (RELIGIONS as readonly string[]).includes(value), "Choose a valid option.");

const educationSchema = z
  .string()
  .refine((value) => (EDUCATION_LEVELS as readonly string[]).includes(value), "Choose a valid option.");

export const preferencesSchema = z.object({
  age_min: z.coerce.number().int().min(18).max(99),
  age_max: z.coerce.number().int().min(18).max(99),
  areas: z.array(areaSchema).max(AREA_NAMES.length).default([]),
  intents: z.array(z.enum(intentValues)).max(4).default([]),
  religions: z.array(religionSchema).max(RELIGIONS.length).default([]),
  education: z.array(educationSchema).max(EDUCATION_LEVELS.length).default([]),
  verified_only: z.boolean().default(false),
  distance_km: z.coerce.number().int().min(1).max(150).default(50),
}).refine((value) => value.age_max >= value.age_min, {
  message: "Maximum age must be greater than or equal to the minimum age.",
  path: ["age_max"],
});

export const onboardingSchema = z.object({
  display_name: trimmed(2, 40, "Display name"),
  dob: dobSchema,
  gender: z.enum(genderValues as [string, ...string[]]),
  looking_for: z.array(z.enum(genderValues as [string, ...string[]])).min(1, "Choose at least one option."),
  area: areaSchema.optional().or(z.literal("")),
  country: countrySchema.optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  neighbourhood: z.string().optional().or(z.literal("")),
  bio: trimmed(40, 600, "Bio"),
  interests: z.array(interestSchema).min(3, "Pick at least three interests.").max(12, "Choose up to 12 interests."),
  intent: z.enum(intentValues as [string, ...string[]]),
  religion: religionSchema.optional().or(z.literal("")),
  education: educationSchema.optional().or(z.literal("")),
  occupation: z.string().trim().max(80).optional().or(z.literal("")),
  photo_ids: z.array(z.string().uuid()).min(2, "Add at least two photos.").max(6),
  preferences: preferencesSchema,
  consent: z.object({
    terms: z.literal(true, { error: "You must accept the Terms of Service." }),
    privacy: z.literal(true, { error: "You must accept the Privacy Policy." }),
  }),
});

export const profileUpdateSchema = z.object({
  display_name: trimmed(2, 40, "Display name").optional(),
  bio: z.string().trim().min(40, "Your bio needs a little more detail.").max(600).optional(),
  area: areaSchema.optional(),
  country: countrySchema.optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  neighbourhood: z.string().optional(),
  occupation: z.string().trim().max(80).optional(),
  religion: religionSchema.optional(),
  education: educationSchema.optional(),
  interests: z.array(interestSchema).min(3).max(12).optional(),
  intent: z.enum(intentValues as [string, ...string[]]).optional(),
  looking_for: z.array(z.enum(genderValues as [string, ...string[]])).min(1).optional(),
  show_online: z.boolean().optional(),
  privacy_visibility: z.enum(["everyone", "verified_only", "hidden"]).optional(),
  incognito: z.boolean().optional(),
  notification_preferences: z
    .object({
      email: z.boolean(),
      push: z.boolean(),
      matches: z.boolean(),
      messages: z.boolean(),
      likes: z.boolean(),
      billing: z.boolean(),
      marketing: z.boolean(),
    })
    .optional(),
});

export const messageSchema = z
  .object({
    body: z.string().trim().max(2000).optional(),
    image_path: z.string().trim().max(400).optional(),
  })
  .refine((value) => Boolean(value.body?.length) || Boolean(value.image_path), {
    message: "Write a message or attach a photo.",
  });

export const reportSchema = z.object({
  target_user_id: z.string().uuid(),
  target_type: z.enum(["user", "message", "photo"]).default("user"),
  target_id: z.string().uuid().optional().nullable(),
  reason: z.enum(reportValues as [string, ...string[]]),
  details: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: trimmed(2, 80, "Name"),
  email: z.string().trim().email("Enter a valid email address."),
  subject: trimmed(4, 140, "Subject"),
  message: trimmed(20, 4000, "Message"),
  website: z.string().max(0, "Spam detected.").optional().or(z.literal("")),
  consent: z.literal(true, { error: "Please confirm you are happy for us to reply." }),
});

export const paymentInitSchema = z.object({
  plan_code: z.string().trim().min(3).max(60),
  currency: z.string().trim().toUpperCase().optional(),
});

export const verificationSchema = z.object({
  type: z.enum(["selfie", "id"]),
  pose_prompt: z.string().trim().max(120).optional(),
});

export const phoneVerifySchema = z.object({
  phone: phoneSchema,
  token: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code."),
});

export const phoneRequestSchema = z.object({ phone: phoneSchema });

export const adminUserActionSchema = z.object({
  user_id: z.string().uuid(),
  action: z.enum(["suspend", "ban", "reinstate", "make_moderator", "make_admin", "remove_role"]),
  note: z.string().trim().max(1000).optional(),
});

export const adminModerationSchema = z.object({
  user_id: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(1000).optional(),
});

export const adminVerificationSchema = z.object({
  request_id: z.string().uuid(),
  action: z.enum(["approve", "reject", "revoke"]),
  note: z.string().trim().max(1000).optional(),
}).superRefine((value, ctx) => {
  if (value.action === "reject" && !value.note?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["note"],
      message: "Please provide a rejection reason so the member knows what to fix.",
    });
  }
  if (value.action === "revoke" && !value.note?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["note"],
      message: "Please provide a reason for revoking this badge.",
    });
  }
});

export const adminReportSchema = z.object({
  report_id: z.string().uuid(),
  action: z.enum(["review", "resolve", "dismiss"]),
  note: z.string().trim().max(1000).optional(),
  suspend_target: z.boolean().optional(),
});

export const adminSettingsSchema = z.object({
  announcement: z.object({
    enabled: z.boolean(),
    message: z.string().trim().max(300),
    href: z.string().trim().max(300).optional().or(z.literal("")),
    linkLabel: z.string().trim().max(60).optional().or(z.literal("")),
  }),
  features: z.object({
    multiMonthPlans: z.boolean(),
    videoDates: z.boolean(),
    incognito: z.boolean(),
    stories: z.boolean(),
    pushNotifications: z.boolean(),
  }),
  pricingNote: z.string().trim().max(500).optional().or(z.literal("")),
});

export const storySchema = z.object({
  id: z.string().uuid().optional(),
  title: trimmed(4, 160, "Title"),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  excerpt: trimmed(20, 300, "Excerpt"),
  content: trimmed(100, 20000, "Content"),
  category: trimmed(2, 60, "Category"),
  author_name: trimmed(2, 80, "Author"),
  cover_gradient: z.string().trim().max(120).optional(),
  status: z.enum(["draft", "published", "archived"]),
});

export const successStorySchema = z.object({
  couple_names: trimmed(2, 120, "Couple names"),
  story: trimmed(40, 4000, "Story"),
  area: z.string().trim().max(80).optional(),
  consent_reference: trimmed(2, 200, "Consent reference"),
  published: z.boolean().default(false),
});

export const faqSchema = z.object({
  id: z.string().uuid().optional(),
  question: trimmed(6, 200, "Question"),
  answer: trimmed(20, 2000, "Answer"),
  category: trimmed(2, 60, "Category"),
  position: z.coerce.number().int().min(0).max(999),
  published: z.boolean().default(true),
});

export const searchSchema = z.object({
  query: z.string().trim().max(80).optional(),
  status: z.enum(["all", "active", "suspended", "banned", "deleted"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
});

export function sanitizeOptional(value: string | undefined | null, max = 4000) {
  if (!value) return null;
  return sanitizeText(value, max) || null;
}
