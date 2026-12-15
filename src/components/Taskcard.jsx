
import { Clock, CheckCircle2, Pencil, Trash2 } from "lucide-react";

function TaskCard({ task, onComplete, onEdit, onDelete }) {
  return (
    <div className="task-card">

      <div className="task-details">
        <h4>{task.title}</h4>

        <p>
          {task.subject} · <Clock size={14} /> {task.time}
        </p>
      </div>

      <div className="task-actions">

        <span className={`priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>

        {task.completed ? (
          <span className="completed-label">
            <CheckCircle2 size={17} />
            Completed
          </span>
        ) : (
          <button type="button" onClick={onComplete}>
            <CheckCircle2 size={17} />
            Complete
          </button>
        )}

        <button type="button" onClick={onEdit} title="Edit task">
          <Pencil size={16} />
        </button>

        <button type="button" onClick={onDelete} title="Delete task">
          <Trash2 size={16} />
        </button>

      </div>
    </div>
  );
}

export default TaskCard;
