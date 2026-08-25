import "dotenv/config";
import { app } from "../src/app.js";
import { runMigrations } from "../src/migrate.js";

// Vercel serverless entrypoint. No app.listen() here — Vercel's Node runtime invokes
// the exported handler directly per request. Migrations run once per cold start
// (idempotent — see migrate.js) instead of at a dedicated startup step, since
// serverless functions have no persistent "server boot" phase.
let migrationsReady = null;

export default async function handler(req, res) {
  if (!migrationsReady) {
    migrationsReady = runMigrations().catch((err) => {
      migrationsReady = null; // allow retrying on the next request instead of wedging forever
      throw err;
    });
  }

  try {
    await migrationsReady;
  } catch (err) {
    console.error("Échec de la migration de la base de données", err);
    res.status(500).json({ error: "Une erreur interne est survenue." });
    return;
  }

  app(req, res);
}
