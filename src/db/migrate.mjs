import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH ?? "./data/saffy.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

const schemaPath = path.resolve(process.cwd(), "src", "db", "schema.sql");
const schema = fs.readFileSync(schemaPath, "utf-8");
db.exec(schema);
db.close();

console.log(`Migration complete: ${dbPath}`);
