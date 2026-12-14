/* Catalogue, site content, favourites and food cart. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api/client";
import { subscribe } from "../api/realtime";
import { getStoredValue, saveValue } from "../utils/storage";
import { useAuth } from "./auth";
import { useToast } from "./ui";

const ItemsContext = createContext(null);
const FavoritesContext = createContext(null);
const CartContext = createContext(null);

export const useItems = () => useContext(ItemsContext);
export const useFavorites = () => useContext(FavoritesContext);
export const useCart = () => useContext(CartContext);

function ItemsProvider({ children }) {
  const [state, setState] = useState({ items: [], loading: true, error: "", live: null });
  const [content, setContent] = useState({ banners: [], featured: [] });

  const reload = useCallback(async (refreshLive = false) => {
    setState((s) => ({ ...s, loading: !s.items.length, error: "" }));
    try {
      const [data, site] = await Promise.all([
        api(refreshLive ? "/items?refresh=1" : "/items", { fresh: true }),
        api("/content", { fresh: true }),
      ]);
      setState({ items: data.items, loading: false, error: "", live: data.live });
      setContent(site);
      return data.live;
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
      return null;
    }
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(() => reload(), 5 * 60 * 1000);
    const stop = subscribe((e) => {
      if (e.type === "capacity") {
        setState((s) => ({
          ...s,
          items: s.items.map((i) => (i.id === e.itemId ? { ...i, available: e.available, booked: e.booked } : i)),
        }));
      }
    });
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [reload]);

  const value = useMemo(() => ({ ...state, content, reload }), [state, content, reload]);
  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const { items, loading } = useItems();
  const toast = useToast();
  const [ids, setIds] = useState(() => getStoredValue("memento_favorites", [], isIdList));
  const idsRef = useRef(ids);
  idsRef.current = ids;
  const userRef = useRef(user);
  userRef.current = user;

  const save = useCallback((next) => {
    idsRef.current = next;
    setIds(next);
    saveValue("memento_favorites", next);
    if (userRef.current) api("/me/favorites", { method: "PUT", body: { ids: next } }).catch(() => {});
  }, []);

  // On login, merge what was saved as a guest with the account.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    const owner = getStoredValue("memento_favorites_owner", "");
    const local = !owner || owner === userId ? idsRef.current : [];
    saveValue("memento_favorites_owner", userId);
    save([...new Set([...userRef.current.favorites, ...local])]);
  }, [userId, save]);

  // Stable callback: memoised cards do not re-render just because the list changed.
  const toggle = useCallback(
    (id) => {
      const has = idsRef.current.includes(id);
      save(has ? idsRef.current.filter((x) => x !== id) : [...idsRef.current, id]);
      toast(has ? "Removed from wishlist" : "Added to wishlist");
    },
    [save, toast],
  );

  // Saved ids can outlive their items (live events that have passed, a reseeded
  // catalogue). Count only the ones that still exist, so the badge matches the list.
  const count = useMemo(() => {
    if (loading || !items.length) return ids.length;
    const known = new Set(items.map((i) => i.id));
    return ids.filter((id) => known.has(id)).length;
  }, [ids, items, loading]);

  const value = useMemo(() => ({ ids, count, toggle }), [ids, count, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

const EMPTY = { itemId: "", name: "", lines: [] };

const isIdList = (v) => Array.isArray(v) && v.every((id) => typeof id === "string");
const isCart = (v) => Array.isArray(v?.lines) && v.lines.every((l) => typeof l?.name === "string" && Number.isFinite(l.price) && Number.isFinite(l.qty));

function CartProvider({ children }) {
  const toast = useToast();
  const [cart, setCart] = useState(() => getStoredValue("memento_cart", EMPTY, isCart));
  const cartRef = useRef(cart);
  cartRef.current = cart;

  useEffect(() => saveValue("memento_cart", cart), [cart]);

  const add = useCallback(
    (item, dish) => {
      const current = cartRef.current;
      if (current.itemId && current.itemId !== item.id && !window.confirm(`Your cart has food from ${current.name}. Start a new cart?`)) return;
      const base = current.itemId === item.id ? current.lines : [];
      const found = base.find((l) => l.name === dish.name);
      const lines = found
        ? base.map((l) => (l.name === dish.name ? { ...l, qty: Math.min(20, l.qty + 1) } : l))
        : [...base, { name: dish.name, price: dish.price, qty: 1 }];
      const next = { itemId: item.id, name: item.name, lines };
      cartRef.current = next;
      setCart(next);
      toast(`${dish.name} added to cart`);
    },
    [toast],
  );

  const setQty = useCallback((name, qty) => {
    setCart((c) => {
      const lines = c.lines.map((l) => (l.name === name ? { ...l, qty: Math.min(20, qty) } : l)).filter((l) => l.qty > 0);
      return lines.length ? { ...c, lines } : EMPTY;
    });
  }, []);

  const clear = useCallback(() => setCart(EMPTY), []);

  const value = useMemo(
    () => ({
      ...cart,
      add,
      setQty,
      clear,
      count: cart.lines.reduce((n, l) => n + l.qty, 0),
      subtotal: cart.lines.reduce((n, l) => n + l.qty * l.price, 0),
    }),
    [cart, add, setQty, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function DataProvider({ children }) {
  return (
    <ItemsProvider>
      <FavoritesProvider>
        <CartProvider>{children}</CartProvider>
      </FavoritesProvider>
    </ItemsProvider>
  );
}
