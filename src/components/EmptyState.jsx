// src/components/EmptyState.jsx
import { FiSun } from "react-icons/fi";
import "./EmptyState.css";

export default function EmptyState({ title, subtitle }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <FiSun size={34} />
      </div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}
