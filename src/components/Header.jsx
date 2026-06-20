// src/components/Header.jsx
import { useState } from "react";
import { FiShare2, FiZap, FiMoreHorizontal, FiSun, FiMoon, FiTrash2 } from "react-icons/fi";
import { useTasks } from "../context/TaskContext";
import { useTheme } from "../context/ThemeContext";
import { useSnackbar } from "../context/SnackbarContext";
import { SidebarToggleButton } from "./Sidebar";
import "./Header.css";

const FILTERS = [
  { key: "all", label: "All tasks" },
  { key: "today", label: "Today" },
  { key: "planned", label: "Planned" },
  { key: "important", label: "Important" },
  { key: "completed", label: "Completed" },
];

function formatToday() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function Header({ onOpenSidebar }) {
  const { activeList, activeFilter, setActiveFilter, activeTasks, deleteList } = useTasks();
  const { theme, toggleTheme } = useTheme();
  const { showSnackbar } = useSnackbar();
  const [showMore, setShowMore] = useState(false);

  const title = activeList ? activeList.name : "Tasks";
  const isCustomList = activeList?.type === "custom";

  return (
    <header className="dash-header">
      <div className="dash-header__top">
        <div className="dash-header__title-row">
          <SidebarToggleButton onClick={onOpenSidebar} />
          <div>
            <h1>{title}</h1>
            <span className="dash-header__date">
              {formatToday()} · {activeTasks.length} task{activeTasks.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="dash-header__actions">
          <button
            className="header-action-btn"
            onClick={() => showSnackbar("Share link copied to clipboard.", "success")}
          >
            <FiShare2 size={15} /> <span>Share</span>
          </button>
          <button
            className="header-action-btn"
            onClick={() => showSnackbar("You're all caught up — no suggestions right now.", "info")}
          >
            <FiZap size={15} /> <span>Suggestions</span>
          </button>
          <div className="dash-header__more-wrap">
            <button className="icon-btn" onClick={() => setShowMore((s) => !s)} aria-label="More options">
              <FiMoreHorizontal size={18} />
            </button>
            {showMore && (
              <div className="dash-header__more-menu">
                <button
                  onClick={() => {
                    toggleTheme();
                    setShowMore(false);
                  }}
                >
                  {theme === "dark" ? <FiSun size={15} /> : <FiMoon size={15} />}
                  {theme === "dark" ? "Light mode" : "Dark mode"}
                </button>
                {isCustomList && (
                  <button
                    className="danger"
                    onClick={() => {
                      deleteList(activeList.id);
                      showSnackbar(`List "${activeList.name}" deleted.`, "info");
                      setShowMore(false);
                    }}
                  >
                    <FiTrash2 size={15} /> Delete list
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="dash-header__filters">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`filter-tab ${activeFilter === f.key ? "filter-tab--active" : ""}`}
            onClick={() => setActiveFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>
    </header>
  );
}
