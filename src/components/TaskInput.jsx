// src/components/TaskInput.jsx
import { useRef, useState } from "react";
import { FiPlus, FiCalendar, FiBell, FiRepeat, FiFlag, FiX } from "react-icons/fi";
import { useTasks } from "../context/TaskContext";
import { useSnackbar } from "../context/SnackbarContext";
import "./TaskInput.css";

const REPEAT_OPTIONS = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
];

export default function TaskInput() {
  const { addTask, activeList, lists } = useTasks();
  const { showSnackbar } = useSnackbar();
  const inputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [reminder, setReminder] = useState("");
  const [repeat, setRepeat] = useState("none");
  const [priority, setPriority] = useState("normal");
  const [openPopover, setOpenPopover] = useState(null); // "due" | "reminder" | "repeat" | "priority" | null

  function togglePopover(name) {
    setOpenPopover((cur) => (cur === name ? null : name));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    const isSmartList = ["myDay", "important", "planned", "assigned"].includes(activeList?.key);
    const fallbackList = lists.find((l) => l.key === "tasks");
    const targetListId = isSmartList ? fallbackList?.id ?? activeList?.id : activeList?.id;

    // "Planned" only ever shows tasks that have a due date — so if you add a
    // task from that view without picking one, default it to today. That way
    // it shows up both under Planned *and* under Tasks (since targetListId
    // above already points there for every smart list).
    const effectiveDueDate =
      dueDate ? new Date(dueDate).toISOString() : activeList?.key === "planned" ? new Date().toISOString() : null;

    await addTask({
      title,
      listId: targetListId,
      dueDate: effectiveDueDate,
      reminder: reminder ? new Date(reminder).toISOString() : null,
      repeat,
      priority,
      important: priority === "high" || activeList?.key === "important",
      myDay: activeList?.key === "myDay" ? true : false,
    });

    showSnackbar("Task added.", "success");
    setTitle("");
    setDueDate("");
    setReminder("");
    setRepeat("none");
    setPriority("normal");
    setOpenPopover(null);
    inputRef.current?.focus();
  }

  const hasDue = !!dueDate;
  const hasReminder = !!reminder;
  const hasRepeat = repeat !== "none";
  const hasPriority = priority !== "normal";

  return (
    <div className="task-input">
      {openPopover && <div className="task-input__backdrop" onClick={() => setOpenPopover(null)} />}

      <form className="task-input__bar" onSubmit={handleSubmit}>
        <button type="submit" className="task-input__add-btn" aria-label="Add task">
          <FiPlus size={18} />
        </button>

        <input
          ref={inputRef}
          type="text"
          placeholder="Add a task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="task-input__chips">
          <div className="task-input__chip-wrap">
            <button
              type="button"
              className={`task-input__chip ${hasDue ? "task-input__chip--active" : ""}`}
              onClick={() => togglePopover("due")}
            >
              <FiCalendar size={14} />
              <span>{hasDue ? new Date(dueDate).toLocaleDateString() : "Due date"}</span>
              {hasDue && (
                <FiX
                  size={12}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDueDate("");
                  }}
                />
              )}
            </button>
            {openPopover === "due" && (
              <div className="task-input__popover">
                <label>Due date</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} autoFocus />
              </div>
            )}
          </div>

          <div className="task-input__chip-wrap">
            <button
              type="button"
              className={`task-input__chip ${hasReminder ? "task-input__chip--active" : ""}`}
              onClick={() => togglePopover("reminder")}
            >
              <FiBell size={14} />
              <span>{hasReminder ? "Reminder set" : "Remind me"}</span>
              {hasReminder && (
                <FiX
                  size={12}
                  onClick={(e) => {
                    e.stopPropagation();
                    setReminder("");
                  }}
                />
              )}
            </button>
            {openPopover === "reminder" && (
              <div className="task-input__popover">
                <label>Remind me</label>
                <input
                  type="datetime-local"
                  value={reminder}
                  onChange={(e) => setReminder(e.target.value)}
                  autoFocus
                />
              </div>
            )}
          </div>

          <div className="task-input__chip-wrap">
            <button
              type="button"
              className={`task-input__chip ${hasRepeat ? "task-input__chip--active" : ""}`}
              onClick={() => togglePopover("repeat")}
            >
              <FiRepeat size={14} />
              <span>{REPEAT_OPTIONS.find((o) => o.value === repeat)?.label}</span>
            </button>
            {openPopover === "repeat" && (
              <div className="task-input__popover">
                <label>Repeat</label>
                {REPEAT_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    className={`task-input__option ${repeat === opt.value ? "task-input__option--selected" : ""}`}
                    onClick={() => {
                      setRepeat(opt.value);
                      setOpenPopover(null);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="task-input__chip-wrap">
            <button
              type="button"
              className={`task-input__chip ${hasPriority ? "task-input__chip--active" : ""}`}
              onClick={() => togglePopover("priority")}
            >
              <FiFlag size={14} />
              <span>{PRIORITY_OPTIONS.find((o) => o.value === priority)?.label}</span>
            </button>
            {openPopover === "priority" && (
              <div className="task-input__popover">
                <label>Priority</label>
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    className={`task-input__option ${priority === opt.value ? "task-input__option--selected" : ""}`}
                    onClick={() => {
                      setPriority(opt.value);
                      setOpenPopover(null);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
