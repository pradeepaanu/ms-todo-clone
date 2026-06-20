// src/components/TaskList.jsx
import { useState } from "react";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { useTasks } from "../context/TaskContext";
import TaskCard from "./TaskCard";
import EmptyState from "./EmptyState";
import "./TaskList.css";

export default function TaskList({ onOpenDrawer }) {
  const { loading, activeTasks, completedTasks, reorderTasks, searchQuery } = useTasks();
  const [completedOpen, setCompletedOpen] = useState(true);
  const [draggedId, setDraggedId] = useState(null);

  if (loading) {
    return (
      <div className="task-list__loading">
        <div className="spinner" />
      </div>
    );
  }

  const noResults = activeTasks.length === 0 && completedTasks.length === 0;

  if (noResults) {
    return searchQuery ? (
      <EmptyState
        title="No matching tasks"
        subtitle={`Nothing found for "${searchQuery}". Try a different search term.`}
      />
    ) : (
      <EmptyState
        title="Focus on your day"
        subtitle="Get things done with My Day, a list that refreshes every day."
      />
    );
  }

  function handleDragStart(id) {
    setDraggedId(id);
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  function handleDrop(targetId) {
    if (draggedId === null || draggedId === targetId) return;
    const ids = activeTasks.map((t) => t.id);
    const fromIndex = ids.indexOf(draggedId);
    const toIndex = ids.indexOf(targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    ids.splice(fromIndex, 1);
    ids.splice(toIndex, 0, draggedId);
    reorderTasks(ids);
    setDraggedId(null);
  }

  return (
    <div className="task-list">
      {activeTasks.length > 0 ? (
        <div className="task-list__section">
          {activeTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onOpenDrawer={onOpenDrawer}
              draggableProps={{
                draggable: true,
                onDragStart: () => handleDragStart(task.id),
                onDragOver: handleDragOver,
                onDrop: () => handleDrop(task.id),
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="All clear" subtitle="No active tasks here right now. Add one below to get started." />
      )}

      {completedTasks.length > 0 && (
        <div className="task-list__completed-section">
          <button className="task-list__completed-toggle" onClick={() => setCompletedOpen((s) => !s)}>
            {completedOpen ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
            Completed ({completedTasks.length})
          </button>
          {completedOpen && (
            <div className="task-list__section">
              {completedTasks.map((task) => (
                <TaskCard key={task.id} task={task} onOpenDrawer={onOpenDrawer} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
