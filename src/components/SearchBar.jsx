// src/components/SearchBar.jsx
import { FiSearch, FiX } from "react-icons/fi";
import { useTasks } from "../context/TaskContext";

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useTasks();

  return (
    <div className="search-box">
      <FiSearch size={16} className="search-box__icon" />
      <input
        type="text"
        placeholder="Search by title, notes or due date"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Search tasks"
      />
      {searchQuery && (
        <button className="search-box__clear" onClick={() => setSearchQuery("")} aria-label="Clear search">
          <FiX size={14} />
        </button>
      )}
    </div>
  );
}
