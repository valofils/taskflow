import pg from "pg";

const { Pool } = pg;

const isLocalDb = /localhost|127\.0\.0\.1|@postgres:/.test(process.env.DATABASE_URL || "");

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error", err);
  process.exit(1);
});

export const query = (text, params) => pool.query(text, params);
