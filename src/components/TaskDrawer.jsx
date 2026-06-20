// src/components/TaskDrawer.jsx
import { useEffect, useRef, useState } from "react";
import {
  FiX,
  FiStar,
  FiCalendar,
  FiBell,
  FiRepeat,
  FiPaperclip,
  FiTrash2,
  FiCheck,
  FiFile,
  FiPlus,
  FiCircle,
} from "react-icons/fi";
import { useTasks } from "../context/TaskContext";
import { useSnackbar } from "../context/SnackbarContext";
import "./TaskDrawer.css";

function toDateInputValue(iso) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

function toDateTimeInputValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function formatDisplayDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function TaskDrawer({ task, onClose }) {
  const { updateTask, deleteTask, toggleComplete, toggleImportant, addStep, toggleStep, editStep, deleteStep } =
    useTasks();
  const { showSnackbar } = useSnackbar();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(task?.title || "");
  const [notes, setNotes] = useState(task?.notes || "");
  const [newStepText, setNewStepText] = useState("");

  useEffect(() => {
    setTitle(task?.title || "");
    setNotes(task?.notes || "");
  }, [task?.id]);

  if (!task) return null;

  function saveTitle() {
    if (title.trim() && title !== task.title) {
      updateTask(task.id, { title: title.trim() });
    } else {
      setTitle(task.title);
    }
  }

  function saveNotes() {
    if (notes !== task.notes) {
      updateTask(task.id, { notes });
    }
  }

  async function handleAttach(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const tooBig = files.find((f) => f.size > 4 * 1024 * 1024);
    if (tooBig) {
      showSnackbar("Attachments are limited to 4MB each.", "error");
      return;
    }
    const newAttachments = await Promise.all(
      files.map(async (f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
        dataUrl: await readFileAsDataUrl(f),
      }))
    );
    updateTask(task.id, { attachments: [...(task.attachments || []), ...newAttachments] });
    showSnackbar(`${files.length} attachment${files.length > 1 ? "s" : ""} added.`, "success");
    e.target.value = "";
  }

  function removeAttachment(index) {
    const next = [...(task.attachments || [])];
    next.splice(index, 1);
    updateTask(task.id, { attachments: next });
  }

  function handleDelete() {
    deleteTask(task.id);
    showSnackbar("Task deleted.", "info");
    onClose();
  }

  function handleAddStep(e) {
    e.preventDefault();
    if (!newStepText.trim()) return;
    addStep(task.id, newStepText);
    setNewStepText("");
  }

  const steps = task.steps || [];
  const completedStepsCount = steps.filter((s) => s.completed).length;

  return (
    <>
      <div className="task-drawer__backdrop" onClick={onClose} />
      <aside className="task-drawer">
        <div className="task-drawer__header">
          <button
            className={`task-drawer__complete-btn ${task.completed ? "task-drawer__complete-btn--done" : ""}`}
            onClick={() => toggleComplete(task.id)}
            title={task.completed ? "Mark as not completed" : "Mark as completed"}
          >
            {task.completed && <FiCheck size={13} />}
          </button>
          <button
            className={`icon-btn task-drawer__star ${task.important ? "task-drawer__star--active" : ""}`}
            onClick={() => toggleImportant(task.id)}
            title={task.important ? "Remove important" : "Mark important"}
          >
            <FiStar size={18} fill={task.important ? "currentColor" : "none"} />
          </button>
          <button className="icon-btn" onClick={onClose} aria-label="Close" style={{ marginLeft: "auto" }}>
            <FiX size={18} />
          </button>
        </div>

        <div className="task-drawer__body">
          <input
            className="task-drawer__title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            placeholder="Task title"
          />

          <div className="task-drawer__steps">
            {steps.length > 0 && (
              <ul className="task-drawer__step-list">
                {steps.map((step) => (
                  <li key={step.id} className={step.completed ? "task-drawer__step--done" : ""}>
                    <button
                      className="task-drawer__step-checkbox"
                      onClick={() => toggleStep(task.id, step.id)}
                      aria-label={step.completed ? "Mark step as not done" : "Mark step as done"}
                    >
                      {step.completed && <FiCheck size={11} />}
                    </button>
                    <input
                      className="task-drawer__step-text"
                      value={step.text}
                      onChange={(e) => editStep(task.id, step.id, e.target.value)}
                    />
                    <button
                      className="task-drawer__step-delete"
                      onClick={() => deleteStep(task.id, step.id)}
                      aria-label="Delete step"
                    >
                      <FiX size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {steps.length > 0 && (
              <div className="task-drawer__step-progress">
                {completedStepsCount} of {steps.length} steps completed
              </div>
            )}
            <form className="task-drawer__add-step-form" onSubmit={handleAddStep}>
              <FiCircle size={15} className="task-drawer__add-step-icon" />
              <input
                type="text"
                placeholder="Add a step"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
              />
              {newStepText.trim() && (
                <button type="submit" className="icon-btn" aria-label="Add step">
                  <FiPlus size={15} />
                </button>
              )}
            </form>
          </div>

          <div className="task-drawer__field">
            <label>
              <FiCalendar size={14} /> Due date
            </label>
            <input
              type="date"
              value={toDateInputValue(task.dueDate)}
              onChange={(e) =>
                updateTask(task.id, { dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })
              }
            />
          </div>

          <div className="task-drawer__field">
            <label>
              <FiBell size={14} /> Reminder
            </label>
            <input
              type="datetime-local"
              value={toDateTimeInputValue(task.reminder)}
              onChange={(e) =>
                updateTask(task.id, {
                  reminder: e.target.value ? new Date(e.target.value).toISOString() : null,
                })
              }
            />
          </div>

          <div className="task-drawer__field">
            <label>
              <FiRepeat size={14} /> Repeat
            </label>
            <select value={task.repeat || "none"} onChange={(e) => updateTask(task.id, { repeat: e.target.value })}>
              <option value="none">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="task-drawer__notes">
            <label>Notes</label>
            <textarea
              rows={5}
              placeholder="Add notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={saveNotes}
            />
          </div>

          <div className="task-drawer__attachments">
            <div className="task-drawer__attachments-header">
              <label>
                <FiPaperclip size={14} /> Attachments
              </label>
              <button className="task-drawer__add-attachment" onClick={() => fileInputRef.current?.click()}>
                Add file
              </button>
              <input ref={fileInputRef} type="file" multiple hidden onChange={handleAttach} />
            </div>
            {(task.attachments || []).length === 0 ? (
              <p className="task-drawer__empty-hint">No attachments yet.</p>
            ) : (
              <ul className="task-drawer__attachment-list">
                {task.attachments.map((a, i) => (
                  <li key={i}>
                    <FiFile size={14} />
                    <span className="task-drawer__attachment-name">{a.name}</span>
                    <span className="task-drawer__attachment-size">{Math.round(a.size / 1024)} KB</span>
                    <button onClick={() => removeAttachment(i)} aria-label="Remove attachment">
                      <FiX size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="task-drawer__timestamps">
            <div>
              <span>Created</span>
              <strong>{formatDisplayDateTime(task.createdAt)}</strong>
            </div>
            <div>
              <span>Last updated</span>
              <strong>{formatDisplayDateTime(task.updatedAt)}</strong>
            </div>
          </div>
        </div>

        <div className="task-drawer__footer">
          <button className="task-drawer__delete-btn" onClick={handleDelete}>
            <FiTrash2 size={15} /> Delete task
          </button>
        </div>
      </aside>
    </>
  );
}
