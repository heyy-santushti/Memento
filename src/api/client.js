/* fetch wrapper with auth header, error messages and a short GET cache. */
import { API_URL } from "../config/env";
import { getStoredValue } from "../utils/storage";

const cache = new Map();
const TTL = 15000;

export const clearCache = () => cache.clear();

export async function api(path, { method = "GET", body, form, fresh = false } = {}) {
  const token = getStoredValue("memento_token", "");
  const key = token + path;

  if (method === "GET" && !fresh) {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL) return hit.promise;
  }

  const promise = (async () => {
    let res;
    try {
      res = await fetch(`${API_URL}/api${path}`, {
        method,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(body && { "Content-Type": "application/json" }),
        },
        body: form || (body && JSON.stringify(body)),
      });
    } catch {
      throw new Error("Cannot reach the server. Check your connection.");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && token) window.dispatchEvent(new Event("memento:logout"));
      throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
    }
    return data;
  })();

  if (method === "GET") {
    cache.set(key, { at: Date.now(), promise });
    promise.catch(() => cache.delete(key));
  } else {
    clearCache();
    promise.then(clearCache, clearCache);
  }
  return promise;
}
