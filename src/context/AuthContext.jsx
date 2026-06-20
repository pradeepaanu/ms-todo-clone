// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { createUser, findUserByEmail, getUserById } from "../db/indexedDB";

const AuthContext = createContext(null);
const SESSION_KEY = "msTodoClone_sessionUserId";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore session (sessionStorage only stores the logged-in user's id —
  // all real user data lives in IndexedDB, never localStorage).
  useEffect(() => {
    const restore = async () => {
      const savedId = sessionStorage.getItem(SESSION_KEY);
      if (savedId) {
        try {
          const user = await getUserById(Number(savedId));
          if (user) setCurrentUser(user);
        } catch {
          sessionStorage.removeItem(SESSION_KEY);
        }
      }
      setAuthLoading(false);
    };
    restore();
  }, []);

  async function login(email, password) {
    const user = await findUserByEmail(email);
    if (!user || user.password !== password) {
      throw new Error("Incorrect email or password.");
    }
    setCurrentUser(user);
    sessionStorage.setItem(SESSION_KEY, String(user.id));
    return user;
  }

  async function signup(name, email, password) {
    const user = await createUser({ name, email, password });
    setCurrentUser(user);
    sessionStorage.setItem(SESSION_KEY, String(user.id));
    return user;
  }

  function logout() {
    setCurrentUser(null);
    sessionStorage.removeItem(SESSION_KEY);
  }

  return (
    <AuthContext.Provider value={{ currentUser, authLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
