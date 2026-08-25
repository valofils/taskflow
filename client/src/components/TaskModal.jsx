import { useEffect, useState } from "react";

const EMPTY_FORM = { title: "", description: "", priority: "medium", dueDate: "" };

export default function TaskModal({ task, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "medium",
        dueDate: task.due_date ? task.due_date.slice(0, 10) : "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [task]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({
      title: form.title.trim(),
      description: form.description.trim() || null,
      priority: form.priority,
      dueDate: form.dueDate || null,
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>{task?.id ? "Modifier la tâche" : "Nouvelle tâche"}</h2>

        <label>
          Titre
          <input
            type="text"
            required
            autoFocus
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>

        <label>
          Description
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        <div className="modal-row">
          <label>
            Priorité
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Basse</option>
              <option value="medium">Moyenne</option>
              <option value="high">Haute</option>
            </select>
          </label>

          <label>
            Échéance
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </label>
        </div>

        <div className="modal-actions">
          {task?.id && (
            <button
              type="button"
              className="btn btn-outline btn-danger"
              onClick={() => onDelete(task.id)}
            >
              Supprimer
            </button>
          )}
          <div className="modal-actions-right">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              Enregistrer
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
