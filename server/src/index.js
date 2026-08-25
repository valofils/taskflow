import "dotenv/config";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { boardsRouter } from "./routes/boards.js";
import { columnsRouter } from "./routes/columns.js";
import { tasksRouter } from "./routes/tasks.js";
import { runMigrations } from "./migrate.js";

const app = express();
const port = process.env.PORT || 4000;
const allowedOrigins = (process.env.CORS_ORIGIN || "").split(",").map((o) => o.trim());

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/boards", boardsRouter);
app.use("/api/columns", columnsRouter);
app.use("/api/tasks", tasksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable." });
});

// Centralized error handler — keeps stack traces out of API responses
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: "Une erreur interne est survenue." });
});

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
