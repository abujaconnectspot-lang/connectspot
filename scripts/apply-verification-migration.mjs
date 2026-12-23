import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
function loadEnv(file) {
  try {
    const content = readFileSync(file, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m || process.env[m[1]]) continue;
      let value = m[2] ?? "";
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[m[1]] = value;
    }
  } catch {}
}
loadEnv(".env.local"); loadEnv(".env");
const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
if (!url) { console.log("No TURSO_DATABASE_URL; skipping apply (migration file created)."); process.exit(0); }
const client = createClient({ url, authToken });
const sql = readFileSync("turso/migrations/20261223000008_selfie_verification.sql", "utf8");
const statements = sql.split(/;\s*\n/).map(s => s.trim()).filter(Boolean);
for (const stmt of statements) {
  try {
    await client.execute(stmt);
    console.log("OK:", stmt.slice(0, 60));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/duplicate column name|already exists/i.test(msg)) {
      console.log("SKIP (already applied):", msg);
    } else {
      console.error("ERR:", msg);
      process.exit(1);
    }
  }
}
console.log("Migration applied.");
