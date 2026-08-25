import TaskCard from "./TaskCard.jsx";

export default function Column({ column, onDragStart, onDropTask, onAddTask, onTaskClick }) {
  return (
    <section
      className="kanban-column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => onDropTask(e, column.id)}
    >
      <header className="kanban-column-head">
        <h2>{column.name}</h2>
        <span className="kanban-column-count">{column.tasks.length}</span>
      </header>

      <div className="kanban-column-tasks">
        {column.tasks.map((task) => (
          <TaskCard key={task.id} task={task} onDragStart={onDragStart} onClick={onTaskClick} />
        ))}
      </div>

      <button type="button" className="kanban-add-task" onClick={() => onAddTask(column.id)}>
        + Ajouter une tâche
      </button>
    </section>
  );
}
