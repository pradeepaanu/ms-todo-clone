// src/context/TaskContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  STORES,
  addItem,
  putItem,
  deleteItem,
  getListsForUser,
  getGroupsForUser,
  getTasksForUser,
} from "../db/indexedDB";

const TaskContext = createContext(null);

function isSameDay(dateStrA, dateStrB) {
  if (!dateStrA || !dateStrB) return false;
  const a = new Date(dateStrA);
  const b = new Date(dateStrB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function TaskProvider({ children }) {
  const { currentUser } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeListId, setActiveListId] = useState(null); // null = "My Day" by default once loaded
  const [activeFilter, setActiveFilter] = useState("all"); // all | important | completed | planned | today
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const refreshAll = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    const [t, l, g] = await Promise.all([
      getTasksForUser(currentUser.id),
      getListsForUser(currentUser.id),
      getGroupsForUser(currentUser.id),
    ]);
    setTasks(t);
    setLists(l);
    setGroups(g);
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      refreshAll().then(() => {
        // default to the "My Day" system list once lists are loaded
      });
    } else {
      setTasks([]);
      setLists([]);
      setGroups([]);
      setLoading(false);
    }
  }, [currentUser, refreshAll]);

  useEffect(() => {
    if (!activeListId && lists.length > 0) {
      const myDay = lists.find((l) => l.key === "myDay");
      if (myDay) setActiveListId(myDay.id);
    }
  }, [lists, activeListId]);

  /* ---------- Task CRUD ---------- */

  const addTask = useCallback(
    async (taskData) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const newTask = await addItem(STORES.TASKS, {
        title: taskData.title?.trim() || "Untitled task",
        notes: taskData.notes || "",
        listId: taskData.listId ?? activeListId,
        userId: currentUser.id,
        completed: false,
        important: taskData.important || false,
        dueDate: taskData.dueDate || null,
        reminder: taskData.reminder || null,
        repeat: taskData.repeat || "none",
        priority: taskData.priority || "normal",
        myDay: taskData.myDay || false,
        attachments: taskData.attachments || [],
        steps: taskData.steps || [],
        order: Date.now(),
        createdAt: now,
        updatedAt: now,
      });
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    },
    [currentUser, activeListId]
  );

  const updateTask = useCallback(async (id, changes) => {
    setTasks((prev) => {
      const existing = prev.find((t) => t.id === id);
      if (!existing) return prev;
      const updated = { ...existing, ...changes, updatedAt: new Date().toISOString() };
      putItem(STORES.TASKS, updated);
      return prev.map((t) => (t.id === id ? updated : t));
    });
  }, []);

  const deleteTask = useCallback(async (id) => {
    await deleteItem(STORES.TASKS, id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setSelectedTaskId((sel) => (sel === id ? null : sel));
  }, []);

  const toggleComplete = useCallback(
    (id) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      updateTask(id, { completed: !task.completed, completedAt: !task.completed ? new Date().toISOString() : null });
    },
    [tasks, updateTask]
  );

  const restoreTask = useCallback((id) => updateTask(id, { completed: false }), [updateTask]);

  const toggleImportant = useCallback(
    (id) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      updateTask(id, { important: !task.important });
    },
    [tasks, updateTask]
  );

  const reorderTasks = useCallback((orderedIds) => {
    setTasks((prev) => {
      const map = new Map(prev.map((t) => [t.id, t]));
      orderedIds.forEach((id, index) => {
        const t = map.get(id);
        if (t) {
          t.order = index;
          putItem(STORES.TASKS, t);
        }
      });
      return [...map.values()];
    });
  }, []);

  /* ---------- Steps (subtasks within a task) ---------- */

  const addStep = useCallback(
    (taskId, text) => {
      if (!text?.trim()) return;
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const newStep = { id: crypto.randomUUID(), text: text.trim(), completed: false };
      updateTask(taskId, { steps: [...(task.steps || []), newStep] });
    },
    [tasks, updateTask]
  );

  const toggleStep = useCallback(
    (taskId, stepId) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const steps = (task.steps || []).map((s) =>
        s.id === stepId ? { ...s, completed: !s.completed } : s
      );
      updateTask(taskId, { steps });
    },
    [tasks, updateTask]
  );

  const editStep = useCallback(
    (taskId, stepId, text) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const steps = (task.steps || []).map((s) => (s.id === stepId ? { ...s, text } : s));
      updateTask(taskId, { steps });
    },
    [tasks, updateTask]
  );

  const deleteStep = useCallback(
    (taskId, stepId) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      updateTask(taskId, { steps: (task.steps || []).filter((s) => s.id !== stepId) });
    },
    [tasks, updateTask]
  );

  /* ---------- List / Group CRUD ---------- */

  const addList = useCallback(
    async (name, groupId = null) => {
      if (!currentUser || !name?.trim()) return;
      const newList = await addItem(STORES.TASK_LISTS, {
        name: name.trim(),
        icon: "list",
        type: "custom",
        groupId,
        userId: currentUser.id,
        createdAt: new Date().toISOString(),
      });
      setLists((prev) => [...prev, newList]);
      return newList;
    },
    [currentUser]
  );

  const deleteList = useCallback(
    async (id) => {
      await deleteItem(STORES.TASK_LISTS, id);
      setLists((prev) => prev.filter((l) => l.id !== id));
      const tasksInList = tasks.filter((t) => t.listId === id);
      await Promise.all(tasksInList.map((t) => deleteItem(STORES.TASKS, t.id)));
      setTasks((prev) => prev.filter((t) => t.listId !== id));
      setActiveListId((prevId) => {
        if (prevId !== id) return prevId;
        const myDay = lists.find((l) => l.key === "myDay");
        return myDay ? myDay.id : null;
      });
    },
    [tasks, lists]
  );

  const addGroup = useCallback(
    async (name) => {
      if (!currentUser || !name?.trim()) return;
      const newGroup = await addItem(STORES.TASK_GROUPS, {
        name: name.trim(),
        userId: currentUser.id,
        collapsed: false,
        createdAt: new Date().toISOString(),
      });
      setGroups((prev) => [...prev, newGroup]);
      return newGroup;
    },
    [currentUser]
  );

  const toggleGroupCollapsed = useCallback(
    (id) => {
      const group = groups.find((g) => g.id === id);
      if (!group) return;
      const updated = { ...group, collapsed: !group.collapsed };
      putItem(STORES.TASK_GROUPS, updated);
      setGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
    },
    [groups]
  );

  const moveListToGroup = useCallback(
    (listId, groupId) => {
      const list = lists.find((l) => l.id === listId);
      if (!list) return;
      const updated = { ...list, groupId };
      putItem(STORES.TASK_LISTS, updated);
      setLists((prev) => prev.map((l) => (l.id === listId ? updated : l)));
    },
    [lists]
  );

  /* ---------- Derived data ---------- */

  const activeList = useMemo(() => lists.find((l) => l.id === activeListId) || null, [lists, activeListId]);

  const taskCountsByList = useMemo(() => {
    const counts = {};
    tasks.forEach((t) => {
      if (!t.completed) counts[t.listId] = (counts[t.listId] || 0) + 1;
    });
    return counts;
  }, [tasks]);

  const importantCount = useMemo(() => tasks.filter((t) => t.important && !t.completed).length, [tasks]);
  const plannedCount = useMemo(() => tasks.filter((t) => t.dueDate && !t.completed).length, [tasks]);
  const myDayCount = useMemo(() => tasks.filter((t) => t.myDay && !t.completed).length, [tasks]);

  const visibleTasks = useMemo(() => {
    let result = tasks;

    // Scope by selected list / smart list
    if (activeList) {
      if (activeList.key === "myDay") {
        result = result.filter((t) => t.myDay);
      } else if (activeList.key === "important") {
        result = result.filter((t) => t.important);
      } else if (activeList.key === "planned") {
        result = result.filter((t) => !!t.dueDate);
      } else if (activeList.key === "assigned") {
        result = result.filter((t) => t.assignedToMe);
      } else if (activeList.key === "tasks") {
        // "Tasks" shows everything not filed under a custom list
        result = result.filter((t) => t.listId === activeList.id);
      } else {
        result = result.filter((t) => t.listId === activeList.id);
      }
    }

    // Top filter bar
    if (activeFilter === "important") result = result.filter((t) => t.important);
    if (activeFilter === "completed") result = result.filter((t) => t.completed);
    if (activeFilter === "planned") result = result.filter((t) => !!t.dueDate);
    if (activeFilter === "today") result = result.filter((t) => isSameDay(t.dueDate, new Date().toISOString()));

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (t) =>
          t.title?.toLowerCase().includes(q) ||
          t.notes?.toLowerCase().includes(q) ||
          (t.dueDate && new Date(t.dueDate).toLocaleDateString().toLowerCase().includes(q))
      );
    }

    return [...result].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [tasks, activeList, activeFilter, searchQuery]);

  const activeTasks = useMemo(() => visibleTasks.filter((t) => !t.completed), [visibleTasks]);
  const completedTasks = useMemo(() => visibleTasks.filter((t) => t.completed), [visibleTasks]);

  const selectedTask = useMemo(() => tasks.find((t) => t.id === selectedTaskId) || null, [tasks, selectedTaskId]);

  const value = {
    loading,
    tasks,
    lists,
    groups,
    activeListId,
    setActiveListId,
    activeList,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    selectedTaskId,
    setSelectedTaskId,
    selectedTask,
    activeTasks,
    completedTasks,
    visibleTasks,
    taskCountsByList,
    importantCount,
    plannedCount,
    myDayCount,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    restoreTask,
    toggleImportant,
    reorderTasks,
    addStep,
    toggleStep,
    editStep,
    deleteStep,
    addList,
    deleteList,
    addGroup,
    toggleGroupCollapsed,
    moveListToGroup,
    refreshAll,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within a TaskProvider");
  return ctx;
}
