import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { syncAdminUser } from "./admin.ts";
import { runMigrations } from "./schema.ts";
import { seedIfEmpty } from "./seed.ts";

const globalForDb = globalThis as unknown as {
  __saffyDb?: DatabaseSync;
  __saffyInitialized?: boolean;
};

function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH;
  if (configured && path.isAbsolute(configured)) {
    return configured;
  }
  const relativeName = (configured ?? "data/saffy.db").replace(/^\.\//, "");
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), relativeName);
}

function initializeDatabase(db: DatabaseSync): void {
  if (globalForDb.__saffyInitialized) return;

  runMigrations(db);
  seedIfEmpty(db);

  const warning = syncAdminUser(db);
  if (warning) {
    console.warn(`[saffy] ${warning}`);
  }

  globalForDb.__saffyInitialized = true;
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__saffyDb) {
    const dbPath = resolveDatabasePath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    globalForDb.__saffyDb = new DatabaseSync(dbPath);
  }
  initializeDatabase(globalForDb.__saffyDb);
  return globalForDb.__saffyDb;
}
