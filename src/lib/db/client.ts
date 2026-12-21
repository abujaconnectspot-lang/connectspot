import "server-only";
import { createClient as createLibSqlClient, type Client, type ResultSet } from "@libsql/client";
import { isDatabaseConfigured, serverEnv } from "@/lib/server/env";

export { isDatabaseConfigured };

export type DbValue = string | number | bigint | Uint8Array | ArrayBuffer | null;
export type DbRow = Record<string, any>;

let client: Client | null = null;

/** Server-only managed SQLite client. Never import from a client component. */
export function getDb(): Client {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "The managed database is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
    );
  }
  if (!client) {
    client = createLibSqlClient({
      url: serverEnv.tursoDatabaseUrl,
      authToken: serverEnv.tursoAuthToken || undefined,
    });
  }
  return client;
}

export async function dbQuery(sql: string, args: unknown[] = []): Promise<DbRow[]> {
  const result = await getDb().execute({ sql, args: args as never[] });
  return normalizeRows(result);
}

export async function dbQueryOne(sql: string, args: unknown[] = []): Promise<DbRow | null> {
  const rows = await dbQuery(sql, args);
  return rows[0] ?? null;
}

export async function dbExecute(sql: string, args: unknown[] = []) {
  return getDb().execute({ sql, args: args as never[] });
}

export async function dbBatch(statements: Array<{ sql: string; args?: unknown[] }>): Promise<ResultSet[]> {
  return getDb().batch(statements.map((statement) => ({
    sql: statement.sql,
    args: (statement.args ?? []) as never[],
  })));
}

function normalizeRows(result: ResultSet): DbRow[] {
  return result.rows.map((row) => {
    const out: DbRow = {};
    for (let index = 0; index < result.columns.length; index += 1) {
      out[result.columns[index]] = row[index] ?? null;
    }
    return out;
  });
}
