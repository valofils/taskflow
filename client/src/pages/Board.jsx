import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";
import Column from "../components/Column.jsx";
import TaskModal from "../components/TaskModal.jsx";

export default function Board() {
  const { boardId } = useParams();
  const { token } = useAuth();

  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalState, setModalState] = useState(null); // { task } | { columnId } | null

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getBoard(token, boardId)
      .then(({ board, columns }) => {
        if (cancelled) return;
        setBoard(board);
        setColumns(columns);
      })
      .catch((err) => setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [token, boardId]);

  function handleDragStart(e, task) {
    e.dataTransfer.setData("text/plain", String(task.id));
  }

  async function handleDropTask(e, targetColumnId) {
    e.preventDefault();
    const taskId = Number(e.dataTransfer.getData("text/plain"));
    if (!taskId) return;

    const sourceColumn = columns.find((c) => c.tasks.some((t) => t.id === taskId));
    const task = sourceColumn?.tasks.find((t) => t.id === taskId);
    if (!task || sourceColumn.id === targetColumnId) return;

    const targetColumn = columns.find((c) => c.id === targetColumnId);
    const newPosition = targetColumn.tasks.length;

    // Optimistic UI update
    setColumns((prev) =>
      prev.map((col) => {
        if (col.id === sourceColumn.id) {
          return { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) };
        }
        if (col.id === targetColumnId) {
          return { ...col, tasks: [...col.tasks, { ...task, column_id: targetColumnId }] };
        }
        return col;
      })
    );

    try {
      await api.updateTask(token, taskId, { columnId: targetColumnId, position: newPosition });
    } catch (err) {
      setError(err.message);
    }
  }

  function openCreateModal(columnId) {
    setModalState({ columnId });
  }

  function openEditModal(task) {
    setModalState({ task });
  }

  async function handleSaveTask(formData) {
    try {
      if (modalState.task) {
        const { task } = await api.updateTask(token, modalState.task.id, formData);
        setColumns((prev) =>
          prev.map((col) => ({
            ...col,
            tasks: col.tasks.map((t) => (t.id === task.id ? { ...t, ...task } : t)),
          }))
        );
      } else {
        const { task } = await api.createTask(token, { columnId: modalState.columnId, ...formData });
        setColumns((prev) =>
          prev.map((col) => (col.id === modalState.columnId ? { ...col, tasks: [...col.tasks, task] } : col))
        );
      }
      setModalState(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await api.deleteTask(token, taskId);
      setColumns((prev) =>
        prev.map((col) => ({ ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }))
      );
      setModalState(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="board-page">
        <div className="board-page-header">
          <Link to="/" className="board-back">
            ← Mes tableaux
          </Link>
          <h1>{loading ? "…" : board?.name}</h1>
        </div>

        {error && <p className="auth-error">{error}</p>}

        {loading ? (
          <p className="page-loading">Chargement…</p>
        ) : (
          <div className="kanban-board">
            {columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                onDragStart={handleDragStart}
                onDropTask={handleDropTask}
                onAddTask={openCreateModal}
                onTaskClick={openEditModal}
              />
            ))}
          </div>
        )}
      </main>

      {modalState && (
        <TaskModal
          task={modalState.task}
          onClose={() => setModalState(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
