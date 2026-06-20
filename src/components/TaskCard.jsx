// src/components/TaskCard.jsx
import { FiStar, FiEdit2, FiTrash2, FiCalendar, FiRotateCcw, FiCheck } from "react-icons/fi";
import { useTasks } from "../context/TaskContext";
import { useSnackbar } from "../context/SnackbarContext";
import "./TaskCard.css";

function formatDueDate(dueDate) {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const isToday = date.toDateString() === today.toDateString();
  const isTomorrow = date.toDateString() === tomorrow.toDateString();
  const isOverdue = date < today && !isToday;

  let label;
  if (isToday) label = "Today";
  else if (isTomorrow) label = "Tomorrow";
  else label = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return { label, isOverdue };
}

export default function TaskCard({ task, onOpenDrawer, draggableProps }) {
  const { toggleComplete, toggleImportant, deleteTask, restoreTask } = useTasks();
  const { showSnackbar } = useSnackbar();

  const due = formatDueDate(task.dueDate);
  const steps = task.steps || [];
  const completedSteps = steps.filter((s) => s.completed).length;

  function handleDelete(e) {
    e.stopPropagation();
    deleteTask(task.id);
    showSnackbar("Task deleted.", "info");
  }

  return (
    <div
      className={`task-card ${task.completed ? "task-card--completed" : ""}`}
      onClick={() => onOpenDrawer(task.id)}
      {...draggableProps}
    >
      <button
        className={`task-card__checkbox ${task.completed ? "task-card__checkbox--checked" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleComplete(task.id);
        }}
        aria-label={task.completed ? "Mark as not completed" : "Mark as completed"}
      >
        {task.completed && <FiCheck size={13} />}
      </button>

      <div className="task-card__body">
        <span className="task-card__title">{task.title}</span>
        {(due || task.notes || steps.length > 0) && (
          <div className="task-card__meta">
            {due && (
              <span className={`task-card__due ${due.isOverdue ? "task-card__due--overdue" : ""}`}>
                <FiCalendar size={11} /> {due.label}
              </span>
            )}
            {steps.length > 0 && (
              <span className="task-card__steps-flag">
                {completedSteps}/{steps.length}
              </span>
            )}
            {task.notes && <span className="task-card__notes-flag">Notes</span>}
          </div>
        )}
      </div>

      <div className="task-card__actions">
        {task.completed && (
          <button
            className="icon-btn"
            onClick={(e) => {
              e.stopPropagation();
              restoreTask(task.id);
            }}
            aria-label="Restore task"
            title="Restore"
          >
            <FiRotateCcw size={15} />
          </button>
        )}
        <button
          className={`icon-btn task-card__star ${task.important ? "task-card__star--active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleImportant(task.id);
          }}
          aria-label={task.important ? "Remove important" : "Mark important"}
          title={task.important ? "Remove important" : "Mark important"}
        >
          <FiStar size={16} fill={task.important ? "currentColor" : "none"} />
        </button>
        <button
          className="icon-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDrawer(task.id);
          }}
          aria-label="Edit task"
          title="Edit"
        >
          <FiEdit2 size={14} />
        </button>
        <button className="icon-btn" onClick={handleDelete} aria-label="Delete task" title="Delete">
          <FiTrash2 size={14} />
        </button>
      </div>
    </div>
  );
}
