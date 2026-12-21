import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(file) {
  try {
    const content = readFileSync(file, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m || process.env[m[1]]) continue;
      let value = m[2] ?? "";
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[m[1]] = value;
    }
  } catch {
    // ignore
  }
}

loadEnv(resolve(".env.local"));
loadEnv(resolve(".env"));

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
if (!url) {
  console.error("Missing TURSO_DATABASE_URL");
  process.exit(1);
}

const client = createClient({ url, authToken });

function splitSql(sql) {
  const statements = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;
  let inTrigger = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql.slice(i, i + 7).toUpperCase();
    if (!inSingle && !inDouble && next === "CREATE " && sql.slice(i).toUpperCase().includes("TRIGGER")) {
      // detect trigger blocks roughly
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    if (!inSingle && !inDouble) {
      // Track BEGIN...END blocks (triggers)
      const upper = sql.slice(Math.max(0, i - 20), i + 20).toUpperCase();
      if (/\bBEGIN\b/.test(sql.slice(i, i + 5).toUpperCase()) && !/TRANSACTION/.test(sql.slice(i, i + 30).toUpperCase())) {
        // could be trigger begin - handled by looking for END;
      }
    }
    current += ch;
    if (ch === ";" && !inSingle && !inDouble) {
      // if we are inside a trigger BEGIN..END, don't split on internal semicolons
      const upperCurrent = current.toUpperCase();
      const isTrigger = upperCurrent.includes("CREATE TRIGGER");
      if (isTrigger) {
        // count BEGIN/END (excluding END as part of statement end marker)
        const begins = (upperCurrent.match(/\bBEGIN\b/g) || []).length;
        const ends = (upperCurrent.match(/\bEND\s*;/g) || []).length;
        if (begins > 0 && ends < begins) {
          continue;
        }
      }
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = "";
    }
  }
  const trimmed = current.trim();
  if (trimmed) statements.push(trimmed);
  return statements;
}

async function runFile(name) {
  const sql = readFileSync(resolve(name), "utf8");
  const statements = splitSql(sql);
  console.log(`Applying ${name} (${statements.length} statements)...`);
  for (const statement of statements) {
    try {
      await client.execute(statement);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      // Ignore harmless "already exists" for idempotent cases? schema should be fresh.
      console.error(`Failed statement in ${name}: ${msg}`);
      console.error(statement.slice(0, 200));
      throw error;
    }
  }
  console.log(`Applied ${name}`);
}

const only = process.argv[2];
if (!only || only === "schema") await runFile("turso/schema.sql");
if (!only || only === "seed") await runFile("turso/seed.sql");

console.log("Database bootstrap complete.");
