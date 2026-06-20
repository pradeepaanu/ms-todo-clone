// src/components/Sidebar.jsx
import { useState } from "react";
import {
  FiSun,
  FiStar,
  FiCalendar,
  FiUser,
  FiHome,
  FiList,
  FiFolder,
  FiChevronDown,
  FiChevronRight,
  FiPlus,
  FiMoon,
  FiLogOut,
  FiX,
  FiMenu,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import { useTheme } from "../context/ThemeContext";
import { useSnackbar } from "../context/SnackbarContext";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import "./Sidebar.css";

const ICONS = {
  sun: FiSun,
  star: FiStar,
  calendar: FiCalendar,
  user: FiUser,
  home: FiHome,
  list: FiList,
};

export default function Sidebar({ sidebarOpen, closeSidebar }) {
  const { currentUser, logout } = useAuth();
  const {
    lists,
    groups,
    activeListId,
    setActiveListId,
    taskCountsByList,
    importantCount,
    plannedCount,
    myDayCount,
    addList,
    addGroup,
    toggleGroupCollapsed,
  } = useTasks();
  const { theme, toggleTheme } = useTheme();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [addListForGroupId, setAddListForGroupId] = useState(null);
  const [newGroupListName, setNewGroupListName] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const systemLists = lists.filter((l) => l.type === "system");
  const customLists = lists.filter((l) => l.type === "custom" && !l.groupId);

  const systemCount = (key) => {
    if (key === "important") return importantCount;
    if (key === "planned") return plannedCount;
    if (key === "myDay") return myDayCount;
    return 0;
  };

  function handleSelectList(id) {
    setActiveListId(id);
    closeSidebar?.();
  }

  async function handleCreateList(e) {
    e.preventDefault();
    if (!newListName.trim()) return;
    const created = await addList(newListName);
    setNewListName("");
    setShowAddList(false);
    showSnackbar(`List "${created.name}" created.`, "success");
    setActiveListId(created.id);
  }

  async function handleCreateGroup(e) {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const created = await addGroup(newGroupName);
    setNewGroupName("");
    setShowAddGroup(false);
    showSnackbar(`Group "${created.name}" created.`, "success");
  }

  async function handleCreateListInGroup(e, groupId) {
    e.preventDefault();
    if (!newGroupListName.trim()) return;
    const created = await addList(newGroupListName, groupId);
    setNewGroupListName("");
    setAddListForGroupId(null);
    showSnackbar(`List "${created.name}" created.`, "success");
    setActiveListId(created.id);
  }

  function handleLogout() {
    logout();
    showSnackbar("You've been signed out.", "info");
    navigate("/", { replace: true });
  }

  const initials = currentUser?.name
    ? currentUser.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <>
      {sidebarOpen && <div className="sidebar-backdrop" onClick={closeSidebar} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar--open" : ""}`}>
        <button className="sidebar__mobile-close icon-btn" onClick={closeSidebar} aria-label="Close sidebar">
          <FiX />
        </button>

        {/* Profile */}
        <div className="sidebar__profile" onClick={() => setShowProfileMenu((s) => !s)}>
          <div className="avatar">{initials}</div>
          <div className="sidebar__profile-info">
            <div className="sidebar__profile-name">{currentUser?.name}</div>
            <div className="sidebar__profile-email">{currentUser?.email}</div>
          </div>
          <FiChevronDown size={14} className="sidebar__profile-caret" />
        </div>

        {showProfileMenu && (
          <div className="sidebar__profile-menu">
            <button onClick={toggleTheme}>
              {theme === "dark" ? <FiSun size={15} /> : <FiMoon size={15} />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
            <button onClick={handleLogout}>
              <FiLogOut size={15} /> Sign out
            </button>
          </div>
        )}

        <div className="sidebar__search">
          <SearchBar />
        </div>

        <nav className="sidebar__nav">
          <ul className="sidebar__list-group">
            {systemLists.map((list) => {
              const Icon = ICONS[list.icon] || FiList;
              const count = systemCount(list.key);
              return (
                <li key={list.id}>
                  <button
                    className={`sidebar__item ${activeListId === list.id ? "sidebar__item--active" : ""}`}
                    onClick={() => handleSelectList(list.id)}
                  >
                    <Icon size={16} />
                    <span className="sidebar__item-label">{list.name}</span>
                    {count > 0 && <span className="sidebar__count">{count}</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="sidebar__divider" />

          <ul className="sidebar__list-group">
            {customLists.map((list) => {
              const count = taskCountsByList[list.id] || 0;
              return (
                <li key={list.id}>
                  <button
                    className={`sidebar__item ${activeListId === list.id ? "sidebar__item--active" : ""}`}
                    onClick={() => handleSelectList(list.id)}
                  >
                    <FiList size={16} />
                    <span className="sidebar__item-label">{list.name}</span>
                    {count > 0 && <span className="sidebar__count">{count}</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          {groups.length > 0 && (
            <>
              <div className="sidebar__divider" />
              {groups.map((group) => {
                const groupLists = lists.filter((l) => l.groupId === group.id);
                return (
                  <div key={group.id} className="sidebar__group">
                    <div className="sidebar__group-row">
                      <button
                        className="sidebar__group-header"
                        onClick={() => toggleGroupCollapsed(group.id)}
                      >
                        {group.collapsed ? <FiChevronRight size={14} /> : <FiChevronDown size={14} />}
                        <FiFolder size={15} />
                        <span>{group.name}</span>
                      </button>
                      <button
                        className="icon-btn sidebar__group-add-btn"
                        onClick={() => {
                          setAddListForGroupId(group.id);
                          if (group.collapsed) toggleGroupCollapsed(group.id);
                        }}
                        aria-label={`Add list to ${group.name}`}
                        title="Add a list to this folder"
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                    {!group.collapsed && (
                      <>
                        {groupLists.length > 0 && (
                          <ul className="sidebar__list-group sidebar__list-group--nested">
                            {groupLists.map((list) => {
                              const count = taskCountsByList[list.id] || 0;
                              return (
                                <li key={list.id}>
                                  <button
                                    className={`sidebar__item ${
                                      activeListId === list.id ? "sidebar__item--active" : ""
                                    }`}
                                    onClick={() => handleSelectList(list.id)}
                                  >
                                    <FiList size={16} />
                                    <span className="sidebar__item-label">{list.name}</span>
                                    {count > 0 && <span className="sidebar__count">{count}</span>}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                        {addListForGroupId === group.id && (
                          <form
                            className="sidebar__add-list-form sidebar__add-list-form--nested"
                            onSubmit={(e) => handleCreateListInGroup(e, group.id)}
                          >
                            <input
                              autoFocus
                              placeholder="List name"
                              value={newGroupListName}
                              onChange={(e) => setNewGroupListName(e.target.value)}
                              onBlur={() => !newGroupListName && setAddListForGroupId(null)}
                            />
                            <button type="submit" className="icon-btn">
                              <FiPlus />
                            </button>
                          </form>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </nav>

        <div className="sidebar__footer">
          {showAddList ? (
            <form onSubmit={handleCreateList} className="sidebar__add-list-form">
              <input
                autoFocus
                placeholder="List name"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onBlur={() => !newListName && setShowAddList(false)}
              />
              <button type="submit" className="icon-btn">
                <FiPlus />
              </button>
            </form>
          ) : (
            <button className="sidebar__add-list-btn" onClick={() => setShowAddList(true)}>
              <FiPlus size={16} /> New list
            </button>
          )}

          {showAddGroup ? (
            <form onSubmit={handleCreateGroup} className="sidebar__add-list-form">
              <input
                autoFocus
                placeholder="Group name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                onBlur={() => !newGroupName && setShowAddGroup(false)}
              />
              <button type="submit" className="icon-btn">
                <FiPlus />
              </button>
            </form>
          ) : (
            <button className="sidebar__add-group-btn" onClick={() => setShowAddGroup(true)}>
              <FiFolder size={15} /> New group
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export function SidebarToggleButton({ onClick }) {
  return (
    <button className="icon-btn sidebar-toggle" onClick={onClick} aria-label="Toggle sidebar">
      <FiMenu size={18} />
    </button>
  );
}
