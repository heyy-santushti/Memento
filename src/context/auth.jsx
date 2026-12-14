/* Logged in user, JWT and private notifications. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearCache } from "../api/client";
import { subscribePrivate } from "../api/realtime";
import { getStoredValue, saveValue } from "../utils/storage";
import { useToast } from "./ui";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(() => getStoredValue("memento_token", ""));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!token);
  const [notifications, setNotifications] = useState([]);
  const [orderPing, setOrderPing] = useState(0);

  const logout = useCallback(() => {
    saveValue("memento_token", "");
    clearCache();
    setToken("");
    setUser(null);
    setNotifications([]);
    setReady(true);
  }, []);

  const signIn = useCallback((data) => {
    saveValue("memento_token", data.token);
    clearCache();
    setUser(data.user);
    setToken(data.token);
    setReady(true);
  }, []);

  useEffect(() => {
    window.addEventListener("memento:logout", logout);
    return () => window.removeEventListener("memento:logout", logout);
  }, [logout]);

  useEffect(() => {
    if (!token) return undefined;
    let alive = true;
    api("/me", { fresh: true })
      .then((d) => alive && setUser(d.user))
      .catch(() => {})
      .finally(() => alive && setReady(true));
    api("/me/notifications", { fresh: true })
      .then((d) => alive && setNotifications(d.notifications))
      .catch(() => {});
    const stop = subscribePrivate((event) => {
      if (event.type === "notification") {
        setNotifications((list) => [event.note, ...list]);
        toast(`${event.note.title}: ${event.note.body}`, "info");
      }
      if (event.type === "order") setOrderPing((n) => n + 1);
    });
    return () => {
      alive = false;
      stop();
    };
  }, [token, toast]);

  const markRead = useCallback(async () => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    await api("/me/notifications/read", { method: "POST" }).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ user, setUser, ready, signIn, logout, notifications, markRead, orderPing }),
    [user, ready, signIn, logout, notifications, markRead, orderPing],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
