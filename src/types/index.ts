export type Gender = "woman" | "man" | "non_binary";
export type ProfileStatus = "active" | "suspended" | "banned" | "deleted";
export type UserRole = "member" | "moderator" | "admin";
export type Intent = "serious" | "casual" | "friendship" | "marriage";
export type LikeType = "like" | "super_like";
export type MatchStatus = "active" | "unmatched";
export type VerificationType = "selfie" | "id";
export type VerificationStatus = "pending" | "approved" | "rejected" | "revoked";
export type ModerationStatus = "pending" | "approved" | "rejected";
export type ReportTarget = "user" | "message" | "photo";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";
export type SubscriptionStatus = "active" | "past_due" | "canceled" | "expired";
export type PlanInterval = "monthly" | "quarterly" | "semiannual";
export type PaymentStatus = "pending" | "success" | "failed" | "refunded";
export type VideoStatus = "invited" | "scheduled" | "accepted" | "declined" | "active" | "ended" | "canceled";
export type ContentStatus = "draft" | "published" | "archived";
export type ProfileVisibility = "everyone" | "verified_only" | "hidden";

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  matches: boolean;
  messages: boolean;
  likes: boolean;
  billing: boolean;
  marketing: boolean;
}

export interface Profile {
  id: string;
  display_name: string | null;
  dob: string | null;
  gender: Gender | null;
  looking_for: Gender[];
  bio: string | null;
  area: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  neighbourhood: string | null;
  intent: Intent | null;
  religion: string | null;
  education: string | null;
  occupation: string | null;
  interests: string[];
  verified_selfie: boolean;
  verified_id: boolean;
  verified_phone: boolean;
  phone: string | null;
  last_active_at: string | null;
  status: ProfileStatus;
  role: UserRole;
  onboarded_at: string | null;
  deleted_at: string | null;
  privacy_visibility: ProfileVisibility;
  incognito: boolean;
  show_online: boolean;
  notification_preferences: NotificationPreferences;
  created_at: string;
  updated_at: string;
}

export interface PublicProfile {
  id: string;
  display_name: string | null;
  age: number | null;
  gender: Gender | null;
  bio: string | null;
  area: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  neighbourhood: string | null;
  intent: Intent | null;
  religion: string | null;
  education: string | null;
  occupation: string | null;
  interests: string[];
  verified_selfie: boolean;
  verified_id: boolean;
  verified_phone: boolean;
  last_active_at: string | null;
  show_online?: boolean;
  primary_photo_url?: string | null;
  photo_urls?: string[];
  distance_band?: string | null;
  shared_interests?: string[];
  match_score?: number;
  liked_you?: boolean;
  is_saved?: boolean;
  created_at?: string;
}

export interface Photo {
  id: string;
  user_id: string;
  path: string;
  position: number;
  moderation_status: ModerationStatus;
  moderation_reason?: string | null;
  created_at: string;
  url?: string | null;
}

export interface Preferences {
  user_id: string;
  age_min: number;
  age_max: number;
  areas: string[];
  intents: string[];
  religions: string[];
  education: string[];
  verified_only: boolean;
  distance_km: number;
  updated_at?: string;
}

export interface Plan {
  id: string;
  code: string;
  name: string;
  amount_kobo: number;
  interval: PlanInterval;
  interval_months: number;
  active: boolean;
  paystack_plan_code: string | null;
  created_at?: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  grace_period_ends_at: string | null;
  paystack_customer_code: string | null;
  paystack_subscription_code: string | null;
  paystack_email_token?: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  subscription_id: string | null;
  reference: string;
  amount_kobo: number;
  amount?: number | null;
  currency: string;
  status: PaymentStatus;
  plan_code: string | null;
  paid_at: string | null;
  created_at: string;
  raw?: Record<string, unknown> | null;
}

export interface MatchRecord {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
  status: MatchStatus;
}

export interface MatchSummary {
  id: string;
  created_at: string;
  other_user: PublicProfile;
  last_message: string | null;
  last_message_at: string | null;
  last_sender_id: string | null;
  unread_count: number;
}

export interface ChatMessage {
  id: string;
  match_id: string;
  sender_id: string;
  body: string | null;
  image_path: string | null;
  image_url?: string | null;
  flagged: boolean;
  flag_reasons?: string[];
  created_at: string;
  read_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  payload: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface VideoSession {
  id: string;
  match_id: string;
  room_name: string | null;
  scheduled_for: string | null;
  started_at: string | null;
  ended_at: string | null;
  status: VideoStatus;
  created_by: string;
  accepted_at: string | null;
  created_at: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  type: VerificationType;
  media_path: string;
  profile_photo_path: string | null;
  pose_prompt: string | null;
  status: VerificationStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  notes: string | null;
  rejection_reason: string | null;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_user_id: string;
  target_type: ReportTarget;
  target_id: string | null;
  reason: string;
  details: string | null;
  status: ReportStatus;
  resolved_by: string | null;
  resolution_note: string | null;
  created_at: string;
  resolved_at: string | null;
  reporter?: PublicProfile | null;
  target?: PublicProfile | null;
}

export interface Story {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author_name: string;
  cover_gradient: string | null;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SuccessStory {
  id: string;
  couple_names: string;
  story: string;
  area: string | null;
  consent_confirmed: boolean;
  consent_reference: string | null;
  photo_path: string | null;
  published: boolean;
  created_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  position: number;
  published: boolean;
}

export interface BlockRecord {
  blocker_id: string;
  blocked_id: string;
  created_at: string;
}

export interface SavedProfile {
  id: string;
  user_id: string;
  target_user_id: string;
  created_at: string;
}

export interface AdminMetrics {
  members: number;
  verified_members: number;
  active_subscriptions: number;
  mrr_kobo: number;
  signups_30d: number;
  churn_30d: number;
  open_reports: number;
  pending_verifications: number;
  matches_total: number;
  messages_24h: number;
  revenue_30d_kobo: number;
}

export interface DiscoverFilters {
  ageMin?: number;
  ageMax?: number;
  areas?: string[];
  intents?: string[];
  religions?: string[];
  education?: string[];
  verifiedOnly?: boolean;
  onlineNow?: boolean;
  distanceKm?: number;
  query?: string;
  country?: string;
  state?: string;
  city?: string;
  neighbourhood?: string;
}

export interface DiscoverCandidate extends PublicProfile {
  distance_km?: number | null;
}

export interface PlatformStats {
  active_members: number;
  verified_members: number;
  matches_total: number;
}

export interface AccessState {
  user: {
    id: string;
    email?: string | null;
  } | null;
  profile: Profile | null;
  subscription: Subscription | null;
  isSubscribed: boolean;
  isOnboarded: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  isModerator: boolean;
}

export interface OnboardingPayload {
  display_name: string;
  dob: string;
  gender: Gender;
  looking_for: Gender[];
  area: string;
  bio: string;
  interests: string[];
  intent: Intent;
  religion?: string;
  education?: string;
  occupation?: string;
  photo_ids: string[];
  preferences: {
    age_min: number;
    age_max: number;
    areas: string[];
    intents: string[];
    verified_only: boolean;
    distance_km: number;
  };
  consent: {
    terms: boolean;
    privacy: boolean;
  };
}

export interface AdminUserSummary {
  id: string;
  email: string | null;
  display_name: string | null;
  area: string | null;
  status: ProfileStatus | "unknown";
  role: UserRole | "member";
  verified_selfie: boolean;
  onboarded_at: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  subscription_status: SubscriptionStatus | null;
}
