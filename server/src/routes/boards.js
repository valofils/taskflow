import { Router } from "express";
import { body, validationResult } from "express-validator";
import { query } from "../db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";

export const boardsRouter = Router();
boardsRouter.use(requireAuth);

async function assertBoardOwnership(boardId, userId) {
  const result = await query("SELECT id FROM boards WHERE id = $1 AND user_id = $2", [
    boardId,
    userId,
  ]);
  return result.rowCount > 0;
}

boardsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const result = await query(
      "SELECT id, name, created_at FROM boards WHERE user_id = $1 ORDER BY created_at ASC",
      [req.userId]
    );
    res.json({ boards: result.rows });
  })
);

boardsRouter.post(
  "/",
  [body("name").trim().isLength({ min: 1, max: 150 }).withMessage("Nom du tableau requis.")],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const board = await query(
      "INSERT INTO boards (user_id, name) VALUES ($1, $2) RETURNING id, name, created_at",
      [req.userId, req.body.name]
    );
    const boardId = board.rows[0].id;

    const defaultColumns = ["À faire", "En cours", "Terminé"];
    for (let i = 0; i < defaultColumns.length; i++) {
      await query("INSERT INTO columns (board_id, name, position) VALUES ($1, $2, $3)", [
        boardId,
        defaultColumns[i],
        i,
      ]);
    }

    res.status(201).json({ board: board.rows[0] });
  })
);

boardsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const boardId = req.params.id;
    const isOwner = await assertBoardOwnership(boardId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Tableau introuvable." });
    }

    const board = await query("SELECT id, name, created_at FROM boards WHERE id = $1", [boardId]);
    const columns = await query(
      "SELECT id, name, position FROM columns WHERE board_id = $1 ORDER BY position ASC",
      [boardId]
    );
    const tasks = await query(
      `SELECT t.id, t.column_id, t.title, t.description, t.priority, t.due_date, t.position
       FROM tasks t
       JOIN columns c ON c.id = t.column_id
       WHERE c.board_id = $1
       ORDER BY t.position ASC`,
      [boardId]
    );

    res.json({
      board: board.rows[0],
      columns: columns.rows.map((col) => ({
        ...col,
        tasks: tasks.rows.filter((task) => task.column_id === col.id),
      })),
    });
  })
);

boardsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const boardId = req.params.id;
    const isOwner = await assertBoardOwnership(boardId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Tableau introuvable." });
    }

    await query("DELETE FROM boards WHERE id = $1", [boardId]);
    res.status(204).send();
  })
);
