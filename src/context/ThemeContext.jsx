import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { getStoredValue, saveValue } from "../utils/storage";
import { ALL_CITIES, cities } from "../data/constants";

/* Context API: theme + selected city (global UI preferences) */
const PrefsContext = createContext(null);

function initialTheme() {
  const saved = getStoredValue("memento_theme", null);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);
  const [city, setCityState] = useState(() => {
    const c = getStoredValue("memento_city", ALL_CITIES);
    return cities.includes(c) || c === ALL_CITIES ? c : ALL_CITIES;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveValue("memento_theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  const setCity = useCallback((c) => {
    setCityState(c);
    saveValue("memento_city", c);
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme, city, setCity }), [theme, toggleTheme, city, setCity]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export const usePreferences = () => useContext(PrefsContext);
