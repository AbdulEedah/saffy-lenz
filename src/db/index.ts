import { syncAdminUser } from "./admin.ts";
import { createDb, type Db } from "./db.ts";
import { runMigrations } from "./schema.ts";
import { seedIfEmpty } from "./seed.ts";

const globalForDb = globalThis as unknown as { __saffyDbReady?: Promise<Db> };

async function initialize(): Promise<Db> {
  const db = createDb();
  try {
    await runMigrations(db);
    await seedIfEmpty(db);
    const warning = await syncAdminUser(db);
    if (warning) console.warn(`[saffy] ${warning}`);
    return db;
  } catch (error) {
    db.close();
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
