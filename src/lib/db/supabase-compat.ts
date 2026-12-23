import "server-only";
import { randomUUID } from "node:crypto";
import { dbExecute, dbQuery, dbQueryOne, isDatabaseConfigured } from "@/lib/db/client";
import { deleteAuthUser, getSessionUser, getUserById, listAuthUsers, signOut as signOutSession } from "@/lib/auth/account";

type Row = Record<string, unknown>;
type Filter =
  | { kind: "eq" | "neq" | "gt" | "gte" | "lt" | "ilike"; column: string; value: unknown }
  | { kind: "is"; column: string; value: null | boolean }
  | { kind: "in"; column: string; values: unknown[] }
  | { kind: "not"; column: string; operator: "is"; value: unknown }
  | { kind: "or"; value: string }
  | { kind: "contains"; column: string; value: unknown };

interface QueryState {
  table: string;
  action: "select" | "insert" | "update" | "upsert" | "delete";
  select?: string;
  count?: "exact";
  head?: boolean;
  values?: Row | Row[];
  upsertConflict?: string;
  filters: Filter[];
  orders: Array<{ column: string; ascending: boolean }>;
  limit?: number;
  single?: "one" | "maybe";
  returning?: boolean;
}

function nowIso() {
  return new Date().toISOString();
}

function quoteIdent(name: string) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Unsupported identifier: ${name}`);
  }
  return `"${name}"`;
}

function normalizeValue(value: unknown): unknown {
  if (typeof value === "boolean") return value ? 1 : 0;
  if (Array.isArray(value) || (value && typeof value === "object" && !(value instanceof Uint8Array))) {
    return JSON.stringify(value);
  }
  return value ?? null;
}

function normalizeRow(row: Row): Row {
  const out: Row = {};
  for (const [key, value] of Object.entries(row)) {
    if (typeof value === "string") {
      if ((value.startsWith("{") && value.endsWith("}")) || (value.startsWith("[") && value.endsWith("]"))) {
        try { out[key] = JSON.parse(value); continue; } catch { /* keep string */ }
      }
      if (value === "true" || value === "false") {
        // leave as string; booleans are represented as 0/1 in DB and come back as numbers
      }
    }
    if (typeof value === "number" && (key.startsWith("is_") || key.startsWith("has_") || ["verified_selfie","verified_id","verified_phone","incognito","show_online","featured","active","published","consent_confirmed","cancel_at_period_end","accepted","flagged"].includes(key))) {
      out[key] = value === 1;
      continue;
    }
    out[key] = value;
  }
  return out;
}

function parseLiteral(raw: string): unknown {
  const value = raw.trim();
  if (value === "null") return null;
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value.replace(/^"|"$/g, "");
}

function parseOrExpression(expr: string): { sql: string; args: unknown[] } {
  // Supports patterns like: user_a.eq.123,user_b.eq.123
  // and: and(user_a.eq.123,user_b.eq.456),and(user_a.eq.456,user_b.eq.123)
  const parts: string[] = [];
  const args: unknown[] = [];
  let depth = 0;
  let current = "";
  const tokens: string[] = [];
  for (const ch of expr) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      tokens.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);

  for (const token of tokens) {
    const trimmed = token.trim();
    const andMatch = trimmed.match(/^and\((.*)\)$/);
    if (andMatch) {
      const inner = parseOrExpression(andMatch[1].replace(/,/g, ","));
      // and(...) uses commas between conditions
      const innerTokens: string[] = [];
      let d = 0; let cur = "";
      for (const ch of andMatch[1]) {
        if (ch === "(") d += 1; if (ch === ")") d -= 1;
        if (ch === "," && d === 0) { innerTokens.push(cur); cur = ""; } else { cur += ch; }
      }
      if (cur) innerTokens.push(cur);
      const conds: string[] = [];
      for (const t of innerTokens) {
        const c = parseCondition(t.trim());
        conds.push(c.sql);
        args.push(...c.args);
      }
      parts.push(`(${conds.join(" AND ")})`);
      continue;
    }
    const c = parseCondition(trimmed);
    parts.push(c.sql);
    args.push(...c.args);
  }
  return { sql: `(${parts.join(" OR ")})`, args };
}

function parseCondition(token: string): { sql: string; args: unknown[] } {
  // column.op.value
  const first = token.indexOf(".");
  const second = token.indexOf(".", first + 1);
  if (first < 0 || second < 0) throw new Error(`Unsupported filter token: ${token}`);
  const column = quoteIdent(token.slice(0, first));
  const op = token.slice(first + 1, second);
  const rawValue = token.slice(second + 1);
  const value = parseLiteral(rawValue);
  switch (op) {
    case "eq": return { sql: `${column} = ?`, args: [normalizeValue(value)] };
    case "neq": return { sql: `${column} <> ?`, args: [normalizeValue(value)] };
    case "gt": return { sql: `${column} > ?`, args: [normalizeValue(value)] };
    case "gte": return { sql: `${column} >= ?`, args: [normalizeValue(value)] };
    case "lt": return { sql: `${column} < ?`, args: [normalizeValue(value)] };
    case "is": return value === null ? { sql: `${column} IS NULL`, args: [] } : { sql: `${column} IS ?`, args: [normalizeValue(value)] };
    default: throw new Error(`Unsupported filter operator: ${op}`);
  }
}

function compileFilters(filters: Filter[]): { sql: string; args: unknown[] } {
  const clauses: string[] = [];
  const args: unknown[] = [];
  for (const filter of filters) {
    if (filter.kind === "eq") { clauses.push(`${quoteIdent(filter.column)} = ?`); args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "neq") { clauses.push(`${quoteIdent(filter.column)} <> ?`); args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "gt") { clauses.push(`${quoteIdent(filter.column)} > ?`); args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "gte") { clauses.push(`${quoteIdent(filter.column)} >= ?`); args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "lt") { clauses.push(`${quoteIdent(filter.column)} < ?`); args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "ilike") { clauses.push(`LOWER(${quoteIdent(filter.column)}) LIKE LOWER(?)`); args.push(filter.value); }
    else if (filter.kind === "is") { clauses.push(filter.value === null ? `${quoteIdent(filter.column)} IS NULL` : `${quoteIdent(filter.column)} = ?`); if (filter.value !== null) args.push(normalizeValue(filter.value)); }
    else if (filter.kind === "in") {
      if (filter.values.length === 0) { clauses.push("1 = 0"); }
      else { clauses.push(`${quoteIdent(filter.column)} IN (${filter.values.map(() => "?").join(", ")})`); args.push(...filter.values.map(normalizeValue)); }
    }
    else if (filter.kind === "not") {
      if (filter.operator === "is" && filter.value === null) clauses.push(`${quoteIdent(filter.column)} IS NOT NULL`);
      else { clauses.push(`NOT (${quoteIdent(filter.column)} IS ?)`); args.push(normalizeValue(filter.value)); }
    }
    else if (filter.kind === "or") {
      const parsed = parseOrExpression(filter.value);
      clauses.push(parsed.sql);
      args.push(...parsed.args);
    }
    else if (filter.kind === "contains") {
      // JSON array containment for simple array columns.
      const values = Array.isArray(filter.value) ? filter.value : [filter.value];
      for (const value of values) {
        clauses.push(`EXISTS (SELECT 1 FROM json_each(${quoteIdent(filter.column)}) WHERE value = ?)`);
        args.push(value);
      }
    }
  }
  return { sql: clauses.length ? ` WHERE ${clauses.join(" AND ")}` : "", args };
}

class QueryBuilder {
  private state: QueryState;
  constructor(table: string) {
    this.state = { table, action: "select", filters: [], orders: [] };
  }
  select(columns = "*", options?: { count?: "exact"; head?: boolean }) {
    this.state.select = columns;
    this.state.count = options?.count;
    this.state.head = options?.head;
    if (this.state.action === "insert" || this.state.action === "update" || this.state.action === "upsert" || this.state.action === "delete") {
      this.state.returning = true;
    } else {
      this.state.action = "select";
    }
    return this;
  }
  insert(values: Row | Row[]) { this.state.action = "insert"; this.state.values = values; return this; }
  update(values: Row) { this.state.action = "update"; this.state.values = values; return this; }
  upsert(values: Row | Row[], options?: { onConflict?: string }) { this.state.action = "upsert"; this.state.values = values; this.state.upsertConflict = options?.onConflict; return this; }
  delete() { this.state.action = "delete"; return this; }
  eq(column: string, value: unknown) { this.state.filters.push({ kind: "eq", column, value }); return this; }
  neq(column: string, value: unknown) { this.state.filters.push({ kind: "neq", column, value }); return this; }
  in(column: string, values: unknown[]) { this.state.filters.push({ kind: "in", column, values }); return this; }
  is(column: string, value: null | boolean) { this.state.filters.push({ kind: "is", column, value }); return this; }
  not(column: string, operator: "is", value: unknown) { this.state.filters.push({ kind: "not", column, operator, value }); return this; }
  or(value: string) { this.state.filters.push({ kind: "or", value }); return this; }
  gte(column: string, value: unknown) { this.state.filters.push({ kind: "gte", column, value }); return this; }
  gt(column: string, value: unknown) { this.state.filters.push({ kind: "gt", column, value }); return this; }
  lt(column: string, value: unknown) { this.state.filters.push({ kind: "lt", column, value }); return this; }
  ilike(column: string, value: unknown) { this.state.filters.push({ kind: "ilike", column, value }); return this; }
  contains(column: string, value: unknown) { this.state.filters.push({ kind: "contains", column, value }); return this; }
  order(column: string, options?: { ascending?: boolean }) { this.state.orders.push({ column, ascending: options?.ascending ?? true }); return this; }
  limit(value: number) { this.state.limit = value; return this; }
  maybeSingle() { this.state.single = "maybe"; return this; }
  single() { this.state.single = "one"; return this; }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled as any, onrejected);
  }

  private async execute(): Promise<any> {
    try {
      if (!isDatabaseConfigured()) return { data: this.state.single ? null : [], error: null, count: 0 };
      const result = await this.executeConfigured();
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const code = /UNIQUE constraint failed/i.test(message) ? "23505" : undefined;
      return { data: null, error: { message, code } };
    }
  }

  private async executeConfigured(): Promise<{ data: unknown; error: unknown; count?: number | null }> {
    const table = quoteIdent(this.state.table);
    const where = compileFilters(this.state.filters);
    const order = this.state.orders.length
      ? ` ORDER BY ${this.state.orders.map((o) => `${quoteIdent(o.column)} ${o.ascending ? "ASC" : "DESC"}`).join(", ")}`
      : "";
    const limit = this.state.limit ? ` LIMIT ${Number(this.state.limit)}` : "";

    if (this.state.action === "select") {
      if (this.state.head) {
        const row = await dbQueryOne(`SELECT COUNT(*) as count FROM ${table}${where.sql}`, where.args);
        return { data: null, error: null, count: Number(row?.count ?? 0) };
      }
      const columns = this.state.select && this.state.select !== "*" ? this.state.select : "*";
      const rows = (await dbQuery(`SELECT ${columns} FROM ${table}${where.sql}${order}${limit}`, where.args)).map(normalizeRow);
      if (this.state.count === "exact") {
        const countRow = await dbQueryOne(`SELECT COUNT(*) as count FROM ${table}${where.sql}`, where.args);
        const count = Number(countRow?.count ?? rows.length);
        if (this.state.single === "maybe") return { data: rows[0] ?? null, error: null, count };
        if (this.state.single === "one") return rows[0] ? { data: rows[0], error: null, count } : { data: null, error: { message: "No rows", code: "PGRST116" }, count };
        return { data: rows, error: null, count };
      }
      if (this.state.single === "maybe") return { data: rows[0] ?? null, error: null };
      if (this.state.single === "one") return rows[0] ? { data: rows[0], error: null } : { data: null, error: { message: "No rows", code: "PGRST116" } };
      return { data: rows, error: null };
    }

    if (this.state.action === "insert") {
      const rows = Array.isArray(this.state.values) ? this.state.values : [this.state.values ?? {}];
      const inserted: Row[] = [];
      for (const row of rows) {
        const record = { id: row.id ?? randomUUID(), ...row } as Row;
        const keys = Object.keys(record);
        const sql = `INSERT INTO ${table} (${keys.map(quoteIdent).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
        await dbExecute(sql, keys.map((k) => normalizeValue(record[k])));
        inserted.push(normalizeRow(record));
      }
      return this.returnResult(inserted);
    }

    if (this.state.action === "update") {
      const values = (this.state.values ?? {}) as Row;
      if ("updated_at" in values === false && this.tableHasUpdatedAt()) values.updated_at = nowIso();
      const keys = Object.keys(values);
      const sql = `UPDATE ${table} SET ${keys.map((k) => `${quoteIdent(k)} = ?`).join(", ")}${where.sql}`;
      await dbExecute(sql, [...keys.map((k) => normalizeValue(values[k])), ...where.args]);
      if (this.state.returning || this.state.single) {
        const rows = (await dbQuery(`SELECT ${this.state.select && this.state.select !== "*" ? this.state.select : "*"} FROM ${table}${where.sql}${order}${limit}`, where.args)).map(normalizeRow);
        return this.returnResult(rows);
      }
      return { data: null, error: null };
    }

    const hasIdColumnCache = new Map<string, boolean>();
async function tableHasIdColumn(table: string): Promise<boolean> {
  if (hasIdColumnCache.has(table)) return hasIdColumnCache.get(table)!;
  const rows = await dbQuery(`PRAGMA table_info(${table})`, []);
  const has = rows.some((r: any) => r.name === "id");
  hasIdColumnCache.set(table, has);
  return has;
}

if (this.state.action === "upsert") {
      const rows = Array.isArray(this.state.values) ? this.state.values : [this.state.values ?? {}];
      const conflict = (this.state.upsertConflict ?? "id").split(",").map((s) => s.trim()).filter(Boolean);
      const out: Row[] = [];
      for (const row of rows) {
        const record = { ...row } as Row;
        const hasId = await tableHasIdColumn(table);
if (!record.id && !conflict.includes("id") && hasId) record.id = randomUUID();
        const keys = Object.keys(record);
        const updateKeys = keys.filter((k) => !conflict.includes(k));
        const sql = `INSERT INTO ${table} (${keys.map(quoteIdent).join(", ")}) VALUES (${keys.map(() => "?").join(", ")}) ON CONFLICT(${conflict.map(quoteIdent).join(", ")}) DO UPDATE SET ${updateKeys.map((k) => `${quoteIdent(k)} = excluded.${quoteIdent(k)}`).join(", ")}`;
        await dbExecute(sql, keys.map((k) => normalizeValue(record[k])));
        out.push(normalizeRow(record));
      }
      return this.returnResult(out);
    }

    if (this.state.action === "delete") {
      if (this.state.returning || this.state.single) {
        const rows = (await dbQuery(`SELECT ${this.state.select && this.state.select !== "*" ? this.state.select : "*"} FROM ${table}${where.sql}${order}${limit}`, where.args)).map(normalizeRow);
        await dbExecute(`DELETE FROM ${table}${where.sql}`, where.args);
        return this.returnResult(rows);
      }
      await dbExecute(`DELETE FROM ${table}${where.sql}`, where.args);
      return { data: null, error: null };
    }

    return { data: null, error: { message: "Unsupported query" } };
  }

  private tableHasUpdatedAt() {
    return ["profiles", "preferences", "subscriptions", "stories", "app_settings", "users"].includes(this.state.table);
  }

  private returnResult(rows: Row[]) {
    if (this.state.single === "maybe") return { data: rows[0] ?? null, error: null };
    if (this.state.single === "one") return rows[0] ? { data: rows[0], error: null } : { data: null, error: { message: "No rows", code: "PGRST116" } };
    return { data: rows, error: null };
  }
}

export function createCompatClient(): any {
  return {
    from(table: string) {
      return new QueryBuilder(table);
    },
    auth: {
      async getUser() {
        const user = await getSessionUser();
        return { data: { user }, error: null };
      },
      async signOut() {
        await signOutSession();
        return { error: null };
      },
      admin: {
        async listUsers() {
          const users = await listAuthUsers();
          return { data: { users }, error: null };
        },
        async getUserById(id: string) {
          const user = await getUserById(id);
          return { data: { user }, error: null };
        },
        async deleteUser(id: string) {
          await deleteAuthUser(id);
          return { data: {}, error: null };
        },
      },
    },
    async rpc(name: string, args: Record<string, unknown> = {}) {
      try {
        const user = await getSessionUser();
        const merged = name === "discover_candidates" ? { p_viewer_id: user?.id ?? null, ...args } : name === "mark_match_read" ? { p_user_id: user?.id ?? null, ...args } : args;
        const data = await runRpc(name, merged);
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: error instanceof Error ? error.message : String(error) } };
      }
    },
    storage: {
      from() {
        return {
          async upload() { return { data: null, error: { message: "Storage moved to /api/media." } }; },
          async remove() { return { data: null, error: { message: "Storage moved to /api/media." } }; },
          async createSignedUrls() { return { data: [], error: { message: "Storage moved to /api/media." } }; },
        };
      },
    },
  };
}

async function runRpc(name: string, args: Record<string, unknown>) {
  if (name === "platform_stats") {
    const row = await dbQueryOne(`
      SELECT
        (SELECT COUNT(*) FROM profiles WHERE status = 'active' AND onboarded_at IS NOT NULL AND deleted_at IS NULL) as active_members,
        (SELECT COUNT(*) FROM profiles WHERE status = 'active' AND onboarded_at IS NOT NULL AND deleted_at IS NULL AND (verified_selfie = 1 OR verified_id = 1)) as verified_members,
        (SELECT COUNT(*) FROM matches WHERE status = 'active') as matches_total
    `);
    return row ?? { active_members: 0, verified_members: 0, matches_total: 0 };
  }

  if (name === "expire_lapsed_subscriptions") {
    const now = nowIso();
    const a = await dbExecute(
      `UPDATE subscriptions SET status = 'expired', updated_at = ? WHERE status IN ('active','canceled') AND current_period_end IS NOT NULL AND current_period_end < ?`,
      [now, now],
    );
    const b = await dbExecute(
      `UPDATE subscriptions SET status = 'expired', updated_at = ? WHERE status = 'past_due' AND grace_period_ends_at IS NOT NULL AND grace_period_ends_at < ?`,
      [now, now],
    );
    return Number(a.rowsAffected ?? 0) + Number(b.rowsAffected ?? 0);
  }

  if (name === "mark_match_read") {
    // The route passes the match ID; user scoping is enforced in the route before RPC.
    // We keep this RPC for compatibility but require p_user_id in our app code path.
    const matchId = String(args.p_match_id ?? "");
    const userId = String(args.p_user_id ?? "");
    if (!matchId || !userId) return nowIso();
    const ts = nowIso();
    await dbExecute(
      `INSERT INTO match_reads (match_id, user_id, last_read_at) VALUES (?, ?, ?) ON CONFLICT(match_id, user_id) DO UPDATE SET last_read_at = excluded.last_read_at`,
      [matchId, userId, ts],
    );
    await dbExecute(
      `UPDATE messages SET read_at = ? WHERE match_id = ? AND sender_id <> ? AND read_at IS NULL`,
      [ts, matchId, userId],
    );
    return ts;
  }

  if (name === "discover_candidates") {
    return discoverCandidates(args);
  }

  throw new Error(`Unsupported RPC: ${name}`);
}

async function discoverCandidates(args: Record<string, unknown>) {
  // Minimal implementation: apply core filters in SQL, score in JS.
  // This preserves privacy/safety exclusions and returns the expected shape.
  const viewerId = String(args.p_viewer_id ?? "");
  if (!viewerId) return [];
  const ageMin = Number(args.p_age_min ?? 18);
  const ageMax = Number(args.p_age_max ?? 99);
  const limit = Math.max(1, Math.min(Number(args.p_limit ?? 30), 60));
  const offset = Math.max(0, Number(args.p_offset ?? 0));
  const query = String(args.p_query ?? "").trim().toLowerCase();
  const areas = Array.isArray(args.p_areas) ? args.p_areas as string[] : [];
  const intents = Array.isArray(args.p_intents) ? args.p_intents as string[] : [];
  const religions = Array.isArray(args.p_religions) ? args.p_religions as string[] : [];
  const education = Array.isArray(args.p_education) ? args.p_education as string[] : [];
  const verifiedOnly = Boolean(args.p_verified_only);
  const onlineNow = Boolean(args.p_online_now);
  const distanceKm = args.p_distance_km == null ? null : Number(args.p_distance_km);

  const rows = await dbQuery(`
    SELECT p.id, p.display_name, p.dob, p.gender, p.bio, p.area, p.intent, p.religion, p.education, p.occupation,
           p.interests, p.verified_selfie, p.verified_id, p.verified_phone, p.last_active_at, p.show_online, p.created_at,
           a.lat as area_lat, a.lng as area_lng,
           EXISTS(SELECT 1 FROM likes l WHERE l.liker_id = p.id AND l.likee_id = ?) as liked_you,
           EXISTS(SELECT 1 FROM saved_profiles s WHERE s.user_id = ? AND s.target_user_id = p.id) as is_saved
    FROM profiles p
    LEFT JOIN areas a ON a.name = p.area
    WHERE p.id <> ?
      AND p.status = 'active'
      AND p.onboarded_at IS NOT NULL
      AND p.deleted_at IS NULL
      AND p.incognito = 0
      AND p.privacy_visibility <> 'hidden'
      AND p.dob IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker_id = ? AND b.blocked_id = p.id) OR (b.blocker_id = p.id AND b.blocked_id = ?))
      AND NOT EXISTS (SELECT 1 FROM passes pa WHERE pa.passer_id = ? AND pa.passed_id = p.id)
      AND NOT EXISTS (SELECT 1 FROM likes li WHERE li.liker_id = ? AND li.likee_id = p.id)
      AND NOT EXISTS (
        SELECT 1 FROM matches m
        WHERE m.status = 'active' AND (
          (m.user_a = ? AND m.user_b = p.id) OR (m.user_a = p.id AND m.user_b = ?)
        )
      )
  `, [viewerId, viewerId, viewerId, viewerId, viewerId, viewerId, viewerId, viewerId, viewerId]);

  const viewer = await dbQueryOne(`SELECT interests, area FROM profiles WHERE id = ?`, [viewerId]);
  const viewerInterests = new Set<string>(Array.isArray(viewer?.interests) ? viewer!.interests as string[] : safeJsonArray(viewer?.interests));
  const viewerArea = await dbQueryOne(`SELECT lat, lng FROM areas WHERE name = ?`, [viewer?.area ?? ""]);

  const mapped = rows.map((row) => normalizeRow(row)).map((row) => {
    const age = calcAge(String(row.dob ?? ""));
    const interests = Array.isArray(row.interests) ? row.interests as string[] : safeJsonArray(row.interests);
    const shared = interests.filter((i) => viewerInterests.has(i));
    const lastActive = row.last_active_at ? String(row.last_active_at) : null;
    const online = lastActive ? Date.now() - Date.parse(lastActive) <= 15 * 60 * 1000 : false;
    const km = viewerArea?.lat != null && viewerArea?.lng != null && row.area_lat != null && row.area_lng != null
      ? haversineKm(Number(viewerArea.lat), Number(viewerArea.lng), Number(row.area_lat), Number(row.area_lng))
      : null;
    const score = 40 + Math.min(30, shared.length * 6) + (row.verified_selfie ? 15 : 0) + (online ? 10 : 0);
    return {
      id: row.id,
      display_name: row.display_name ?? null,
      age,
      gender: row.gender ?? null,
      bio: row.bio ?? null,
      area: row.area ?? null,
      intent: row.intent ?? null,
      religion: row.religion ?? null,
      education: row.education ?? null,
      occupation: row.occupation ?? null,
      interests,
      verified_selfie: Boolean(row.verified_selfie),
      verified_id: Boolean(row.verified_id),
      verified_phone: Boolean(row.verified_phone),
      last_active_at: row.show_online ? lastActive : null,
      show_online: Boolean(row.show_online),
      distance_km: km,
      shared_interests: shared,
      match_score: score,
      liked_you: Boolean(row.liked_you),
      is_saved: Boolean(row.is_saved),
      created_at: row.created_at,
    };
  }).filter((row) => {
    if (row.age == null || row.age < ageMin || row.age > ageMax) return false;
    if (areas.length && !areas.includes(String(row.area ?? ""))) return false;
    if (intents.length && !intents.includes(String(row.intent ?? ""))) return false;
    if (religions.length && !religions.includes(String(row.religion ?? ""))) return false;
    if (education.length && !education.includes(String(row.education ?? ""))) return false;
    if (verifiedOnly && !row.verified_selfie) return false;
    if (onlineNow) {
      const last = row.last_active_at ? Date.parse(String(row.last_active_at)) : 0;
      if (!last || Date.now() - last > 15 * 60 * 1000) return false;
    }
    if (query) {
      const name = String(row.display_name ?? "").toLowerCase();
      if (!name.includes(query)) return false;
    }
    if (distanceKm != null && row.distance_km != null && row.distance_km > distanceKm) return false;
    return true;
  }).sort((a, b) => {
    if (b.match_score !== a.match_score) return b.match_score - a.match_score;
    const at = a.last_active_at ? Date.parse(String(a.last_active_at)) : 0;
    const bt = b.last_active_at ? Date.parse(String(b.last_active_at)) : 0;
    if (bt !== at) return bt - at;
    return Date.parse(String(b.created_at ?? 0)) - Date.parse(String(a.created_at ?? 0));
  });

  return mapped.slice(offset, offset + limit);
}

function safeJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === "string") { try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; } }
  return [];
}

function calcAge(dob: string) {
  if (!dob) return null;
  const date = new Date(dob);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const m = now.getUTCMonth() - date.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < date.getUTCDate())) age -= 1;
  return age;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
