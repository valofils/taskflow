import { Router } from "express";
import { body, validationResult } from "express-validator";
import { query } from "../db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { columnBelongsToUser } from "../utils/ownership.js";

export const columnsRouter = Router();
columnsRouter.use(requireAuth);

columnsRouter.post(
  "/",
  [
    body("boardId").isInt().withMessage("boardId invalide."),
    body("name").trim().isLength({ min: 1, max: 100 }).withMessage("Nom de colonne requis."),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { boardId, name } = req.body;

    const board = await query("SELECT id FROM boards WHERE id = $1 AND user_id = $2", [
      boardId,
      req.userId,
    ]);
    if (board.rowCount === 0) {
      return res.status(404).json({ error: "Tableau introuvable." });
    }

    const maxPosition = await query(
      "SELECT COALESCE(MAX(position), -1) AS max_position FROM columns WHERE board_id = $1",
      [boardId]
    );

    const result = await query(
      "INSERT INTO columns (board_id, name, position) VALUES ($1, $2, $3) RETURNING id, name, position",
      [boardId, name, maxPosition.rows[0].max_position + 1]
    );

    res.status(201).json({ column: result.rows[0] });
  })
);

columnsRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const columnId = req.params.id;
    const isOwner = await columnBelongsToUser(columnId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Colonne introuvable." });
    }

    const { name, position } = req.body;
    const result = await query(
      `UPDATE columns
       SET name = COALESCE($1, name), position = COALESCE($2, position)
       WHERE id = $3
       RETURNING id, name, position`,
      [name ?? null, position ?? null, columnId]
    );

    res.json({ column: result.rows[0] });
  })
);

columnsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const columnId = req.params.id;
    const isOwner = await columnBelongsToUser(columnId, req.userId);
    if (!isOwner) {
      return res.status(404).json({ error: "Colonne introuvable." });
    }

    await query("DELETE FROM columns WHERE id = $1", [columnId]);
    res.status(204).send();
  })
);
