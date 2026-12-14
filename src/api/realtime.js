/* Live updates over Server-Sent Events. */
import { API_URL } from "../config/env";
import { api } from "./client";

export function subscribe(onEvent) {
  if (typeof EventSource === "undefined") return () => {};
  const source = new EventSource(`${API_URL}/api/stream`);
  source.onmessage = (e) => onEvent(JSON.parse(e.data));
  return () => source.close();
}

/* Private stream: a fresh one-time ticket is needed for every (re)connection. */
export function subscribePrivate(onEvent) {
  if (typeof EventSource === "undefined") return () => {};
  let source;
  let timer;
  let closed = false;

  async function connect() {
    try {
      const { ticket } = await api("/me/stream-ticket", { method: "POST" });
      if (closed) return;
      source = new EventSource(`${API_URL}/api/me/stream?ticket=${ticket}`);
      source.onmessage = (e) => onEvent(JSON.parse(e.data));
      source.onerror = () => {
        source.close();
        timer = setTimeout(connect, 4000);
      };
    } catch {
      if (!closed) timer = setTimeout(connect, 8000);
    }
  }
  connect();

  return () => {
    closed = true;
    clearTimeout(timer);
    source?.close();
  };
}
