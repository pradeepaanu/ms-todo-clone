// src/components/Snackbar.jsx
import { useEffect } from "react";
import { useSnackbar } from "../context/SnackbarContext";
import "./Snackbar.css";

export default function Snackbar() {
  const { snackbar, hideSnackbar } = useSnackbar();

  useEffect(() => {
    if (!snackbar) return;
    const timer = setTimeout(hideSnackbar, 4000);
    return () => clearTimeout(timer);
  }, [snackbar, hideSnackbar]);

  if (!snackbar) return null;

  return (
    <div className={`snackbar snackbar--${snackbar.type}`} role="status">
      <span>{snackbar.message}</span>
      <div className="snackbar__actions">
        {snackbar.action && (
          <button
            className="snackbar__action-btn"
            onClick={() => {
              snackbar.action.onClick();
              hideSnackbar();
            }}
          >
            {snackbar.action.label}
          </button>
        )}
        <button className="snackbar__close" onClick={hideSnackbar} aria-label="Dismiss">
          ×
        </button>
      </div>
    </div>
  );
}
