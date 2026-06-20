// src/context/SnackbarContext.jsx
import { createContext, useCallback, useContext, useState } from "react";

const SnackbarContext = createContext(null);

export function SnackbarProvider({ children }) {
  const [snackbar, setSnackbar] = useState(null); // { message, type, action }

  const showSnackbar = useCallback((message, type = "info", action = null) => {
    setSnackbar({ message, type, action, id: Date.now() });
  }, []);

  const hideSnackbar = useCallback(() => setSnackbar(null), []);

  return (
    <SnackbarContext.Provider value={{ snackbar, showSnackbar, hideSnackbar }}>
      {children}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error("useSnackbar must be used within a SnackbarProvider");
  return ctx;
}
