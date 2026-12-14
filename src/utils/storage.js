/*
  Saved data can come from an older version or another app on the same address,
  so anything with the wrong shape is ignored.
*/
const sameKind = (a, b) => typeof a === typeof b && Array.isArray(a) === Array.isArray(b) && (a === null) === (b === null);

export function getStoredValue(key, fallback, isValid = (value) => sameKind(value, fallback)) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value !== null && isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function saveValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked (private mode). The app still works.
  }
}
