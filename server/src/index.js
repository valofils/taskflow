import "dotenv/config";
import { app } from "./app.js";
import { runMigrations } from "./migrate.js";

const port = process.env.PORT || 4000;

// Traditional long-running server entrypoint — used by Docker, Render, and local dev.
// (Vercel's serverless entrypoint is server/api/index.js — it imports the same `app`
// but never listens on a port.)
runMigrations()
  .then(() => {
    app.listen(port, () => {
      console.log(`TaskFlow API démarrée sur http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Échec de la migration de la base de données", err);
    process.exit(1);
  });
