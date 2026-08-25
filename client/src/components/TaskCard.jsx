const PRIORITY_LABELS = { low: "Basse", medium: "Moyenne", high: "Haute" };

export default function TaskCard({ task, onDragStart, onClick }) {
  const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString("fr-FR") : null;

  return (
    <article
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onClick(task)}
    >
      <div className="task-card-top">
        <span className={`priority-badge priority-${task.priority}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
        {dueDate && <span className="task-due">{dueDate}</span>}
      </div>
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}
    </article>
  );
}
