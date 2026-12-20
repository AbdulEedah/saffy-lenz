import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client";

/**
 * Thin async wrapper over libSQL. The same code talks to a Turso database in production (TURSO_DATABASE_URL)
 * and to a plain SQLite file on a developer machine (DATABASE_PATH), so nothing else needs to know which.
 * Keep this file free of path aliases and non-erasable TS syntax: `node src/db/migrate.mjs` imports it directly.
 */
export type SqlArg = string | number | null;

export interface Statement {
  sql: string;
  args?: SqlArg[];
}

export interface Db {
  all<T = Record<string, unknown>>(sql: string, args?: SqlArg[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, args?: SqlArg[]): Promise<T | undefined>;
  run(sql: string, args?: SqlArg[]): Promise<{ changes: number; lastInsertRowid: number }>;
  /** Runs the statements as one atomic write transaction. */
  batch(statements: Statement[]): Promise<void>;
  close(): void;
}

export function resolveDbTarget(cwd: string = process.cwd()): { url: string; authToken?: string; remote: boolean } {
  const remoteUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (remoteUrl) {
    return { url: remoteUrl, authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined, remote: true };
  }
  if (process.env.VERCEL) {
    // Vercel's filesystem is read-only, so a local SQLite file can never work there.
    const error = new Error("TURSO_DATABASE_URL is not set for this deployment. Add it (and TURSO_AUTH_TOKEN) in Vercel -> Settings -> Environment Variables, then redeploy.");
    (error as Error & { isConfig?: boolean }).isConfig = true;
    throw error;
  }
  const configured = process.env.DATABASE_PATH;
  const file = configured && path.isAbsolute(configured) ? configured : path.resolve(cwd, (configured ?? "data/saffy.db").replace(/^\.\//, ""));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return { url: `file:${file.replace(/\\/g, "/")}`, remote: false };
}

function wrap(client: Client): Db {
  const toObjects = <T>(rs: { columns: string[]; rows: ArrayLike<unknown>[] }): T[] =>
    rs.rows.map((row) => Object.fromEntries(rs.columns.map((col, i) => [col, row[i]])) as T);

  return {
    async all<T>(sql: string, args: SqlArg[] = []) {
      return toObjects<T>(await client.execute({ sql, args: args as InValue[] }));
    },
    async get<T>(sql: string, args: SqlArg[] = []) {
      return toObjects<T>(await client.execute({ sql, args: args as InValue[] }))[0];
    },
    async run(sql: string, args: SqlArg[] = []) {
      const rs = await client.execute({ sql, args: args as InValue[] });
      return { changes: rs.rowsAffected, lastInsertRowid: Number(rs.lastInsertRowid ?? 0) };
    },
    async batch(statements: Statement[]) {
      await client.batch(
        statements.map((s) => ({ sql: s.sql, args: (s.args ?? []) as InValue[] })),
        "write",
      );
    },
    close() {
      client.close();
    },
  };
}

export function createDb(): Db {
  const target = resolveDbTarget();
  return wrap(createClient({ url: target.url, authToken: target.authToken }));
}
