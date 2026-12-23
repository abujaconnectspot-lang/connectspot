-- Abuja Connect Spot — libSQL/Turso schema.
-- Managed SQLite only. Do not use a local database file in production.

PRAGMA foreign_keys = ON;

-- ─────────────────────────────────────────────────────────────
-- Application auth
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id                 TEXT PRIMARY KEY,
  email              TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone              TEXT UNIQUE,
  password_hash      TEXT NOT NULL,
  email_verified_at  TEXT,
  phone_verified_at  TEXT,
  last_sign_in_at    TEXT,
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS auth_tokens (
  token_hash   TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type         TEXT NOT NULL CHECK (type IN ('email_confirmation','password_reset')),
  next_path    TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at   TEXT NOT NULL,
  consumed_at  TEXT
);

CREATE INDEX IF NOT EXISTS auth_tokens_user_idx ON auth_tokens(user_id, type);

CREATE TABLE IF NOT EXISTS phone_otps (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phone       TEXT NOT NULL,
  code_hash   TEXT NOT NULL,
  attempts    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at  TEXT NOT NULL,
  consumed_at TEXT
);

CREATE INDEX IF NOT EXISTS phone_otps_user_idx ON phone_otps(user_id, created_at DESC);

-- ─────────────────────────────────────────────────────────────
-- Private media objects (replaces Supabase Storage)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS media_objects (
  path         TEXT PRIMARY KEY,
  bucket       TEXT NOT NULL CHECK (bucket IN ('profile-photos','chat-images','verification')),
  owner_id     TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes   INTEGER NOT NULL,
  sha256       TEXT NOT NULL,
  data         BLOB NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS media_objects_owner_bucket_idx ON media_objects(owner_id, bucket, created_at DESC);

-- ─────────────────────────────────────────────────────────────
-- Reference data and profiles
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS areas (
  name       TEXT PRIMARY KEY,
  lat        REAL NOT NULL,
  lng        REAL NOT NULL,
  featured   INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0,1)),
  blurb      TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS regions (
  id TEXT PRIMARY KEY,
  country_id TEXT NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS profiles (
  id                      TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name            TEXT,
  dob                     TEXT,
  gender                  TEXT CHECK (gender IN ('woman','man','non_binary')),
  looking_for             TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(looking_for)),
  bio                     TEXT,
  area                    TEXT REFERENCES areas(name) ON UPDATE CASCADE ON DELETE SET NULL,
  country TEXT,
  state TEXT,
  city TEXT,
  neighbourhood TEXT,
  intent                  TEXT CHECK (intent IN ('serious','casual','friendship','marriage')),
  religion                TEXT,
  education               TEXT,
  occupation              TEXT,
  interests               TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(interests)),
  verified_selfie         INTEGER NOT NULL DEFAULT 0 CHECK (verified_selfie IN (0,1)),
  verified_id             INTEGER NOT NULL DEFAULT 0 CHECK (verified_id IN (0,1)),
  verified_phone          INTEGER NOT NULL DEFAULT 0 CHECK (verified_phone IN (0,1)),
  phone                   TEXT UNIQUE,
  last_active_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  status                  TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','banned','deleted')),
  role                    TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member','moderator','admin')),
  onboarded_at            TEXT,
  deleted_at              TEXT,
  privacy_visibility      TEXT NOT NULL DEFAULT 'everyone' CHECK (privacy_visibility IN ('everyone','verified_only','hidden')),
  incognito               INTEGER NOT NULL DEFAULT 0 CHECK (incognito IN (0,1)),
  show_online             INTEGER NOT NULL DEFAULT 1 CHECK (show_online IN (0,1)),
  notification_preferences TEXT NOT NULL DEFAULT '{"email":true,"push":true,"matches":true,"messages":true,"likes":true,"billing":true,"marketing":false}' CHECK (json_valid(notification_preferences)),
  created_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS profiles_status_idx ON profiles(status, onboarded_at);
CREATE INDEX IF NOT EXISTS profiles_last_active_idx ON profiles(last_active_at DESC);
CREATE INDEX IF NOT EXISTS profiles_area_idx ON profiles(area);
CREATE INDEX IF NOT EXISTS profiles_display_name_idx ON profiles(display_name COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS photos (
  id               TEXT PRIMARY KEY,
  user_id          TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  path             TEXT NOT NULL UNIQUE,
  position         INTEGER NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 5),
  moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending','approved','rejected')),
  moderation_reason TEXT,
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS photos_user_idx ON photos(user_id, position);
CREATE INDEX IF NOT EXISTS photos_moderation_idx ON photos(moderation_status, created_at);

CREATE TABLE IF NOT EXISTS preferences (
  user_id       TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  age_min       INTEGER NOT NULL DEFAULT 18 CHECK (age_min BETWEEN 18 AND 99),
  age_max       INTEGER NOT NULL DEFAULT 45 CHECK (age_max BETWEEN 18 AND 99),
  areas         TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(areas)),
  intents       TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(intents)),
  religions     TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(religions)),
  education     TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(education)),
  verified_only INTEGER NOT NULL DEFAULT 0 CHECK (verified_only IN (0,1)),
  distance_km   INTEGER NOT NULL DEFAULT 50 CHECK (distance_km BETWEEN 1 AND 150),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (age_max >= age_min)
);

-- ─────────────────────────────────────────────────────────────
-- Matching and messaging
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS likes (
  liker_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  likee_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL DEFAULT 'like' CHECK (type IN ('like','super_like')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (liker_id, likee_id),
  CHECK (liker_id <> likee_id)
);

CREATE INDEX IF NOT EXISTS likes_likee_idx ON likes(likee_id, created_at DESC);
CREATE INDEX IF NOT EXISTS likes_liker_created_idx ON likes(liker_id, created_at DESC);

CREATE TABLE IF NOT EXISTS passes (
  passer_id  TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  passed_id  TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (passer_id, passed_id),
  CHECK (passer_id <> passed_id)
);

CREATE INDEX IF NOT EXISTS passes_passer_idx ON passes(passer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS matches (
  id           TEXT PRIMARY KEY,
  user_a       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_b       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','unmatched')),
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unmatched_at TEXT,
  unmatched_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  UNIQUE (user_a, user_b),
  CHECK (user_a < user_b)
);

CREATE INDEX IF NOT EXISTS matches_user_a_idx ON matches(user_a, status);
CREATE INDEX IF NOT EXISTS matches_user_b_idx ON matches(user_b, status);

CREATE TABLE IF NOT EXISTS match_reads (
  match_id     TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_read_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (match_id, user_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id          TEXT PRIMARY KEY,
  match_id    TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body        TEXT CHECK (body IS NULL OR length(body) BETWEEN 1 AND 2000),
  image_path  TEXT,
  flagged     INTEGER NOT NULL DEFAULT 0 CHECK (flagged IN (0,1)),
  flag_reasons TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(flag_reasons)),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at     TEXT,
  CHECK (body IS NOT NULL OR image_path IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS messages_match_created_idx ON messages(match_id, created_at DESC);
CREATE INDEX IF NOT EXISTS messages_unread_idx ON messages(match_id, created_at) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS messages_flagged_idx ON messages(flagged, created_at DESC) WHERE flagged = 1;

CREATE TABLE IF NOT EXISTS video_sessions (
  id           TEXT PRIMARY KEY,
  match_id     TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  room_name    TEXT,
  scheduled_for TEXT,
  started_at   TEXT,
  ended_at     TEXT,
  status       TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited','scheduled','accepted','declined','active','ended','canceled')),
  created_by   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  accepted_at  TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS video_sessions_match_idx ON video_sessions(match_id, created_at DESC);

CREATE TABLE IF NOT EXISTS blocks (
  blocker_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS blocks_blocked_idx ON blocks(blocked_id);

CREATE TABLE IF NOT EXISTS reports (
  id             TEXT PRIMARY KEY,
  reporter_id    TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_type    TEXT NOT NULL DEFAULT 'user' CHECK (target_type IN ('user','message','photo')),
  target_id      TEXT,
  reason         TEXT NOT NULL CHECK (reason IN ('fake_profile','scam','harassment','solicitation','inappropriate','underage','spam','other')),
  details        TEXT CHECK (details IS NULL OR length(details) <= 1000),
  status         TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved','dismissed')),
  resolved_by    TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  resolution_note TEXT,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  resolved_at    TEXT
);

CREATE INDEX IF NOT EXISTS reports_status_idx ON reports(status, created_at);
CREATE INDEX IF NOT EXISTS reports_target_idx ON reports(target_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS verification_requests (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('selfie','id')),
  media_path  TEXT NOT NULL,
  profile_photo_path TEXT,
  pose_prompt TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','revoked')),
  reviewed_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  notes       TEXT,
  rejection_reason TEXT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS verification_requests_status_idx ON verification_requests(status, created_at);
CREATE INDEX IF NOT EXISTS verification_requests_user_idx ON verification_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS verification_requests_user_status_idx ON verification_requests(user_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS saved_profiles (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (user_id, target_user_id),
  CHECK (user_id <> target_user_id)
);

-- ─────────────────────────────────────────────────────────────
-- Billing
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS plans (
  id                TEXT PRIMARY KEY,
  code              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  amount_kobo       INTEGER NOT NULL CHECK (amount_kobo > 0),
  "interval"        TEXT NOT NULL CHECK ("interval" IN ('monthly','quarterly','semiannual')),
  interval_months   INTEGER NOT NULL CHECK (interval_months BETWEEN 1 AND 12),
  active            INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  paystack_plan_code TEXT,
  created_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id                        TEXT PRIMARY KEY,
  user_id                   TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id                   TEXT REFERENCES plans(id) ON DELETE SET NULL,
  status                    TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','past_due','canceled','expired')),
  current_period_start      TEXT,
  current_period_end        TEXT,
  grace_period_ends_at      TEXT,
  paystack_customer_code    TEXT,
  paystack_subscription_code TEXT,
  paystack_email_token      TEXT,
  cancel_at_period_end      INTEGER NOT NULL DEFAULT 0 CHECK (cancel_at_period_end IN (0,1)),
  canceled_at               TEXT,
  created_at                TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at                TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS subscriptions_status_idx ON subscriptions(status, current_period_end);

CREATE TABLE IF NOT EXISTS payments (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_id TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
  reference       TEXT NOT NULL UNIQUE,
  amount_kobo     INTEGER NOT NULL CHECK (amount_kobo >= 0),
  amount REAL,
  currency        TEXT NOT NULL DEFAULT 'NGN',
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','success','failed','refunded')),
  plan_code       TEXT,
  paid_at         TEXT,
  raw             TEXT CHECK (raw IS NULL OR json_valid(raw)),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS payments_user_idx ON payments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payments_status_idx ON payments(status, created_at DESC);

CREATE TABLE IF NOT EXISTS webhook_events (
  id           TEXT PRIMARY KEY,
  provider     TEXT NOT NULL DEFAULT 'paystack',
  event_type   TEXT,
  payload      TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload)),
  processed_at TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- ─────────────────────────────────────────────────────────────
-- Notifications and content
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS notifications (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  payload    TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload)),
  read_at    TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_unread_idx ON notifications(user_id, created_at) WHERE read_at IS NULL;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint     TEXT NOT NULL UNIQUE,
  p256dh       TEXT NOT NULL,
  auth         TEXT NOT NULL,
  user_agent   TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_used_at TEXT
);

CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON push_subscriptions(user_id);

CREATE TABLE IF NOT EXISTS stories (
  id             TEXT PRIMARY KEY,
  slug           TEXT NOT NULL UNIQUE,
  title          TEXT NOT NULL,
  excerpt        TEXT NOT NULL,
  content        TEXT NOT NULL,
  category       TEXT NOT NULL,
  author_name    TEXT NOT NULL,
  cover_gradient TEXT,
  status         TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  published_at   TEXT,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS stories_status_idx ON stories(status, published_at DESC);

CREATE TABLE IF NOT EXISTS success_stories (
  id               TEXT PRIMARY KEY,
  couple_names     TEXT NOT NULL,
  story            TEXT NOT NULL,
  area             TEXT,
  consent_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (consent_confirmed IN (0,1)),
  consent_reference TEXT,
  photo_path       TEXT,
  published        INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0,1)),
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS faqs (
  id        TEXT PRIMARY KEY,
  question  TEXT NOT NULL,
  answer    TEXT NOT NULL,
  category  TEXT NOT NULL,
  position  INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0,1))
);

CREATE INDEX IF NOT EXISTS faqs_position_idx ON faqs(published, position);

CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(value)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS consents (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL CHECK (kind IN ('terms','privacy','marketing','photo','video')),
  version    TEXT NOT NULL,
  accepted   INTEGER NOT NULL DEFAULT 1 CHECK (accepted IN (0,1)),
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS consents_user_idx ON consents(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id   TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  action     TEXT NOT NULL,
  target_type TEXT,
  target_id  TEXT,
  metadata   TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(metadata)),
  ip_address TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_actor_idx ON audit_log(actor_id, created_at DESC);
