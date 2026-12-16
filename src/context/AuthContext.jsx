import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getStoredValue, saveValue, removeValue } from "../utils/storage";

/*
  Context API: authentication.
  Demo only — accounts live in localStorage (no backend).
  Passwords are stored as-is, so never reuse a real password.
*/
const AuthContext = createContext(null);
const USERS_KEY = "memento_users";
const SESSION_KEY = "memento_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredValue(SESSION_KEY, null));

  const startSession = useCallback((u) => {
    const { password: _pw, ...safe } = u;
    saveValue(SESSION_KEY, safe);
    setUser(safe);
    return safe;
  }, []);

  const signup = useCallback(
    ({ name, email, password }) => {
      const users = getStoredValue(USERS_KEY, []);
      const mail = email.trim().toLowerCase();
      if (users.some((u) => u.email === mail)) return { ok: false, error: "An account with this email already exists. Try logging in." };
      const u = { id: Date.now(), name: name.trim(), email: mail, password, phone: "", bio: "", avatar: "🙂", joinedAt: new Date().toISOString(), prefs: { notifications: true, newsletter: false } };
      saveValue(USERS_KEY, [...users, u]);
      return { ok: true, user: startSession(u) };
    },
    [startSession]
  );

  const login = useCallback(
    ({ email, password }) => {
      const users = getStoredValue(USERS_KEY, []);
      const mail = email.trim().toLowerCase();
      const found = users.find((u) => u.email === mail);
      if (!found) return { ok: false, error: "No account found with this email. Please sign up first." };
      if (found.password !== password) return { ok: false, error: "Incorrect password. Please try again." };
      return { ok: true, user: startSession(found) };
    },
    [startSession]
  );

  const logout = useCallback(() => {
    removeValue(SESSION_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback((changes) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...changes };
      saveValue(SESSION_KEY, next);
      const users = getStoredValue(USERS_KEY, []).map((u) => (u.email === current.email ? { ...u, ...changes } : u));
      saveValue(USERS_KEY, users);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ user, isAuthed: !!user, signup, login, logout, updateProfile }), [user, signup, login, logout, updateProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
