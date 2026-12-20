import { syncAdminUser } from "./admin.ts";
import { createDb } from "./db.ts";
import { runMigrations } from "./schema.ts";
import { seedIfEmpty } from "./seed.ts";

const db = createDb();
await runMigrations(db);
await seedIfEmpty(db);

const warning = await syncAdminUser(db);
if (warning) console.warn(`Warning: ${warning}`);

db.close();
console.log("Seed script completed.");
