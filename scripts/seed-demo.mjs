import { createClient } from "@libsql/client";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(file) {
  try {
    const content = readFileSync(file, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m || process.env[m[1]]) continue;
      let value = m[2] ?? "";
      if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[m[1]] = value;
    }
  } catch {}
}
loadEnv(resolve(".env.local"));
loadEnv(resolve(".env"));

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
if (!url) {
  console.error("Missing TURSO_DATABASE_URL. Set managed Turso credentials first.");
  process.exit(1);
}
const db = createClient({ url, authToken });

function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${Buffer.from(derived).toString("hex")}`;
}

const password = process.env.DEMO_PASSWORD || "DemoPass123!";
const now = new Date().toISOString();

const demos = [
  { email: "amina.demo@abujaconnectspot.com", name: "Amina", gender: "woman", looking_for: "men", area: "Wuse II", intent: "relationship", dob: "1996-05-12" },
  { email: "chinedu.demo@abujaconnectspot.com", name: "Chinedu", gender: "man", looking_for: "women", area: "Maitama", intent: "relationship", dob: "1993-09-02" },
  { email: "zara.demo@abujaconnectspot.com", name: "Zara", gender: "woman", looking_for: "everyone", area: "Garki", intent: "dating", dob: "1998-01-20" },
];

async function upsertUser(demo) {
  const existing = await db.execute({ sql: "SELECT id FROM users WHERE email = ? COLLATE NOCASE", args: [demo.email] });
  const id = existing.rows[0]?.id ? String(existing.rows[0].id) : randomUUID();
  if (!existing.rows[0]) {
    await db.execute({ sql: "INSERT INTO users (id, email, password_hash, email_verified_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)", args: [id, demo.email, hashPassword(password), now, now, now] });
  }
  await db.execute({
    sql: `INSERT INTO profiles (id, display_name, dob, gender, looking_for, area, intent, bio, occupation, interests, verified_selfie, verified_phone, status, role, onboarded_at, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'active', 'member', ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET display_name=excluded.display_name, dob=excluded.dob, gender=excluded.gender, looking_for=excluded.looking_for, area=excluded.area, intent=excluded.intent, bio=excluded.bio, occupation=excluded.occupation, interests=excluded.interests, verified_selfie=1, verified_phone=1, status='active', onboarded_at=excluded.onboarded_at, updated_at=excluded.updated_at`,
    args: [id, demo.name, demo.dob, demo.gender, demo.looking_for, demo.area, demo.intent, `Hi, I'm ${demo.name}. Demo profile for Abuja Connect Spot.`, "Professional", JSON.stringify(["Music", "Food", "Travel"]), now, now, now],
  });
  await db.execute({ sql: "INSERT INTO preferences (user_id, created_at, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO NOTHING", args: [id, now, now] });
  return id;
}

const ids = [];
for (const demo of demos) ids.push(await upsertUser(demo));

// Create a mutual match between first two demos.
const [a, b] = ids;
const matchId = randomUUID();
await db.execute({ sql: "INSERT OR IGNORE INTO likes (id, liker_id, likee_id, created_at) VALUES (?, ?, ?, ?)", args: [randomUUID(), a, b, now] });
await db.execute({ sql: "INSERT OR IGNORE INTO likes (id, liker_id, likee_id, created_at) VALUES (?, ?, ?, ?)", args: [randomUUID(), b, a, now] });
const existingMatch = await db.execute({ sql: "SELECT id FROM matches WHERE (user_a=? AND user_b=?) OR (user_a=? AND user_b=?) LIMIT 1", args: [a, b, b, a] });
const finalMatchId = existingMatch.rows[0]?.id ? String(existingMatch.rows[0].id) : matchId;
if (!existingMatch.rows[0]) {
  await db.execute({ sql: "INSERT INTO matches (id, user_a, user_b, status, created_at, last_message_at) VALUES (?, ?, ?, 'active', ?, ?)", args: [matchId, a, b, now, now] });
}
await db.execute({ sql: "INSERT INTO messages (id, match_id, sender_id, body, message_type, created_at) VALUES (?, ?, ?, ?, 'text', ?)", args: [randomUUID(), finalMatchId, a, "Hi! This is a seeded demo conversation.", now] });
await db.execute({ sql: "INSERT INTO messages (id, match_id, sender_id, body, message_type, created_at) VALUES (?, ?, ?, ?, 'text', ?)", args: [randomUUID(), finalMatchId, b, "Welcome to Abuja Connect Spot demo chat.", now] });

console.log("Seeded demo users:");
for (const d of demos) console.log(`- ${d.email} / ${password}`);
console.log("Note: demo profiles have no uploaded photos; upload photos in the app for a full visual test.");
