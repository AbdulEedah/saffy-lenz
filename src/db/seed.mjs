import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { syncAdminUser } from "./admin.ts";
import { runMigrations } from "./schema.ts";
import { seedIfEmpty } from "./seed.ts";

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH ?? "./data/saffy.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
runMigrations(db);
seedIfEmpty(db);

const warning = syncAdminUser(db);
if (warning) console.warn(`Warning: ${warning}`);

db.close();
console.log("Seed script completed.");
