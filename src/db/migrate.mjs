import { createDb } from "./db.ts";
import { runMigrations } from "./schema.ts";

const db = createDb();
const version = await runMigrations(db);
db.close();

console.log(`Migration complete (schema v${version}).`);
