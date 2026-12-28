export default function TaskList({ tasks, onEdit, onDelete, onToggle }) {
  if (tasks.length === 0) {
    return <p className="muted">No tasks yet. Add one above!</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={task.done ? "done" : ""}>
          <label>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => onToggle(task)}
            />
            <span className="task-text">
              <strong>{task.title}</strong>
              {task.description && <small>{task.description}</small>}
            </span>
          </label>
          <span className="row-actions">
            <button type="button" onClick={() => onEdit(task)}>
              Edit
            </button>
            <button type="button" className="danger" onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}