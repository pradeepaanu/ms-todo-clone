// src/pages/Dashboard.jsx
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import TaskList from "../components/TaskList";
import TaskInput from "../components/TaskInput";
import TaskDrawer from "../components/TaskDrawer";
import { useTasks } from "../context/TaskContext";
import "./Dashboard.css";

const WALLPAPER =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=80";

export default function Dashboard() {
  const { selectedTask, setSelectedTaskId } = useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard">
      <Sidebar sidebarOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <main className="dashboard__main" style={{ backgroundImage: `url(${WALLPAPER})` }}>
        <div className="dashboard__main-overlay" />
        <div className="dashboard__main-content">
          <Header onOpenSidebar={() => setSidebarOpen(true)} />
          <TaskList onOpenDrawer={setSelectedTaskId} />
          <TaskInput />
        </div>
      </main>

      {selectedTask && <TaskDrawer task={selectedTask} onClose={() => setSelectedTaskId(null)} />}
    </div>
  );
}
