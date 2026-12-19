import { Check, Pencil, Trash2, Calendar, AlertTriangle, RotateCcw } from 'lucide-react';

function formatDueDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const PRIORITY_LABELS = {
  high: 'High Priority',
  medium: 'Medium Priority',
  low: 'Low Priority',
};

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isOverdue = !task.completed && new Date(task.dueDate) < new Date();
  const taskId = task.id || task._id;

  return (
    <article
      className={`task-card${task.completed ? ' completed' : ''}${
        isOverdue ? ' overdue' : ''
      }`}
    >
      <button
        type="button"
        className={`task-check${task.completed ? ' checked' : ''}`}
        onClick={() => onToggle(taskId)}
        aria-label={task.completed ? 'Reopen task' : 'Mark task as completed'}
        title={task.completed ? 'Reopen task' : 'Mark as completed'}
      >
        {task.completed && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <div className="task-top">
          <h3 className="task-title">{task.title}</h3>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          <span className={`badge badge-${task.priority}`}>
            {PRIORITY_LABELS[task.priority] || task.priority}
          </span>

          {task.completed ? (
            <span className="badge badge-completed">Completed</span>
          ) : isOverdue ? (
            <span className="badge badge-overdue">
              <AlertTriangle size={12} />
              Overdue · {formatDueDate(task.dueDate)}
            </span>
          ) : (
            <span className="badge badge-due">
              <Calendar size={12} />
              Due {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-icon"
          onClick={() => onToggle(taskId)}
          title={task.completed ? 'Reopen task' : 'Mark complete'}
          aria-label={task.completed ? 'Reopen task' : 'Mark complete'}
        >
          {task.completed ? <RotateCcw size={16} /> : <Check size={16} />}
        </button>
        <button
          type="button"
          className="btn-icon"
          onClick={() => onEdit(task)}
          title="Edit task"
          aria-label="Edit task"
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className="btn-icon danger"
          onClick={() => onDelete(task)}
          title="Delete task"
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
