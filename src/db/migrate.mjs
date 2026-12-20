import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { runMigrations } from "./schema.ts";

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH ?? "./data/saffy.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
const version = runMigrations(db);
db.close();

console.log(`Migration complete (schema v${version}): ${dbPath}`);
