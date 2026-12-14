/* Toasts, theme and selected city. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getStoredValue, saveValue } from "../utils/storage";
import { CITIES, DEFAULT_CITY } from "../config/env";

const ToastContext = createContext(() => {});
const PrefsContext = createContext(null);

export const useToast = () => useContext(ToastContext);
export const usePrefs = () => useContext(PrefsContext);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const [theme, setTheme] = useState(() =>
    getStoredValue("memento_theme", window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  );
  const [city, setCityState] = useState(() => {
    const saved = getStoredValue("memento_city", DEFAULT_CITY);
    return CITIES.includes(saved) ? saved : DEFAULT_CITY;
  });

  const toast = useCallback((message, kind = "success") => {
    const id = ++nextId.current;
    setToasts((list) => [...list.slice(-3), { id, message, kind }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveValue("memento_theme", theme);
  }, [theme]);

  const prefs = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      city,
      setCity: (next) => {
        setCityState(next);
        saveValue("memento_city", next);
      },
    }),
    [theme, city],
  );

  return (
    <ToastContext.Provider value={toast}>
      <PrefsContext.Provider value={prefs}>
        {children}
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.kind}`}>
              {t.message}
            </div>
          ))}
        </div>
      </PrefsContext.Provider>
    </ToastContext.Provider>
  );
}
