import { Router } from "express";
import { body, validationResult } from "express-validator";
import { query } from "../db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { columnBelongsToUser, taskBelongsToUser } from "../utils/ownership.js";

export const tasksRouter = Router();
tasksRouter.use(requireAuth);

tasksRouter.post(
  "/",
  [
    body("columnId").isInt().withMessage("columnId invalide."),
    body("title").trim().isLength({ min: 1, max: 200 }).withMessage("Titre requis."),
    body("priority").optional().isIn(["low", "medium", "high"]),
    body("dueDate").optional({ nullable: true }).isISO8601(),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { columnId, title, description = null, priority = "medium", dueDate = null } = req.body;

    const isOwner = await columnBelongsToUser(columnId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Colonne introuvable." });
    }

    const maxPosition = await query(
      "SELECT COALESCE(MAX(position), -1) AS max_position FROM tasks WHERE column_id = $1",
      [columnId]
    );

    const result = await query(
      `INSERT INTO tasks (column_id, title, description, priority, due_date, position)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, column_id, title, description, priority, due_date, position`,
      [columnId, title, description, priority, dueDate, maxPosition.rows[0].max_position + 1]
    );

    res.status(201).json({ task: result.rows[0] });
  })
);

tasksRouter.patch(
  "/:id",
  [
    body("title").optional().trim().isLength({ min: 1, max: 200 }),
    body("priority").optional().isIn(["low", "medium", "high"]),
    body("dueDate").optional({ nullable: true }).isISO8601(),
    body("columnId").optional().isInt(),
    body("position").optional().isInt(),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const taskId = req.params.id;
    const isOwner = await taskBelongsToUser(taskId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Tâche introuvable." });
    }

    // If the task is moving to a different column, make sure that column also belongs to the user
    if (req.body.columnId !== undefined) {
      const targetOwner = await columnBelongsToUser(req.body.columnId, req.userId);
      if (!targetOwner) {
        return res.status(404).json({ error: "Colonne cible introuvable." });
      }
    }

    const { title, description, priority, dueDate, columnId, position } = req.body;

    const result = await query(
      `UPDATE tasks SET
         title       = COALESCE($1, title),
         description = COALESCE($2, description),
         priority    = COALESCE($3, priority),
         due_date    = COALESCE($4, due_date),
         column_id   = COALESCE($5, column_id),
         position    = COALESCE($6, position)
       WHERE id = $7
       RETURNING id, column_id, title, description, priority, due_date, position`,
      [
        title ?? null,
        description ?? null,
        priority ?? null,
        dueDate ?? null,
        columnId ?? null,
        position ?? null,
        taskId,
      ]
    );

    res.json({ task: result.rows[0] });
  })
);

tasksRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const taskId = req.params.id;
    const isOwner = await taskBelongsToUser(taskId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Tâche introuvable." });
    }

    await query("DELETE FROM tasks WHERE id = $1", [taskId]);
    res.status(204).send();
  })
);
