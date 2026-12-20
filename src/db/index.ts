import { syncAdminUser } from "./admin.ts";
import { createDb, type Db } from "./db.ts";
import { runMigrations } from "./schema.ts";
import { seedIfEmpty } from "./seed.ts";

const globalForDb = globalThis as unknown as { __saffyDbReady?: Promise<Db> };

/** Startup steps, so a failure can say which one broke (see /api/health). */
export type InitStage = "connect" | "migrate" | "seed" | "admin";

async function initialize(): Promise<Db> {
  let stage: InitStage = "connect";
  let db: Db | undefined;
  try {
    db = createDb();
    stage = "migrate";
    await runMigrations(db);
    stage = "seed";
    await seedIfEmpty(db);
    stage = "admin";
    const warning = await syncAdminUser(db);
    if (warning) console.warn(`[saffy] ${warning}`);
    return db;
  } catch (error) {
    db?.close();
    if (error instanceof Error) (error as Error & { stage?: InitStage }).stage = stage;
    throw error;
  }
}

/** Opens the database once per server instance, applying migrations, starter data and the admin login. */
export function getDb(): Promise<Db> {
  if (!globalForDb.__saffyDbReady) {
    const ready = initialize();
    // A failed start must not be cached forever: the next request tries again.
    ready.catch(() => {
      if (globalForDb.__saffyDbReady === ready) globalForDb.__saffyDbReady = undefined;
    });
    globalForDb.__saffyDbReady = ready;
  }
  return globalForDb.__saffyDbReady;
}

export type { Db };
