import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Applies the schema on every boot. Safe to run repeatedly — every statement in
// schema.sql uses CREATE TABLE/INDEX IF NOT EXISTS. This is what lets a managed
// host (Render, Railway...) get a ready database without a separate migration step.
export async function runMigrations() {
  const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
  const sql = readFileSync(schemaPath, "utf8");
  await pool.query(sql);
}
