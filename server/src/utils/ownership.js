import { query } from "../db.js";

export async function columnBelongsToUser(columnId, userId) {
  const result = await query(
    `SELECT c.id FROM columns c
     JOIN boards b ON b.id = c.board_id
     WHERE c.id = $1 AND b.user_id = $2`,
    [columnId, userId]
  );
  return result.rowCount > 0;
}

export async function taskBelongsToUser(taskId, userId) {
  const result = await query(
    `SELECT t.id FROM tasks t
     JOIN columns c ON c.id = t.column_id
     JOIN boards b ON b.id = c.board_id
     WHERE t.id = $1 AND b.user_id = $2`,
    [taskId, userId]
  );
  return result.rowCount > 0;
}
