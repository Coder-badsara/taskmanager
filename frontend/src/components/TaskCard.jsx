const statusClassMap = {
  todo: 'badge badge-gray',
  in_progress: 'badge badge-blue',
  done: 'badge badge-green',
};

const priorityClassMap = {
  low: 'badge badge-green',
  medium: 'badge badge-amber',
  high: 'badge badge-red',
};

export default function TaskCard({ task, onEdit, onDelete }) {
  return (
    <article className="task-card">
      <div className="task-card__top">
        <div>
          <p className="task-card__eyebrow">Task</p>
          <h3>{task.title}</h3>
        </div>
        <div className="task-card__actions">
          <button type="button" className="icon-button" onClick={() => onEdit(task)} aria-label="Edit task">
            Edit
          </button>
          <button type="button" className="icon-button danger" onClick={() => onDelete(task)} aria-label="Delete task">
            Delete
          </button>
        </div>
      </div>

      <div className="task-card__badges">
        <span className={statusClassMap[task.status] || 'badge'}>{task.status.replace('_', ' ')}</span>
        <span className={priorityClassMap[task.priority] || 'badge'}>{task.priority}</span>
      </div>

      <p className="task-card__description">{task.description || 'No description provided.'}</p>

      <div className="task-card__meta">
        <span>User: {task.user?.name}</span>
        <span>Due: {task.due_date || 'No due date'}</span>
      </div>
    </article>
  );
}
