/* =====================================================
   LOCAL STORAGE helpers (safe: never throw)
===================================================== */

export function getStoredValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function saveValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — ignore */
  }
}

export function removeValue(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
