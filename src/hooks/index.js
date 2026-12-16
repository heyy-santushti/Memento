import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCatalog, selectReviews, blendRating } from "../store/selectors";
import { checkDueReminders } from "../utils/calendar";

/* ---------- debounce a fast-changing value ---------- */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/* ---------- state mirrored to localStorage ---------- */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [key, value]);
  return [value, setValue];
}

/* ---------- close dropdowns on outside click / Escape ---------- */
export function useClickOutside(ref, handler) {
  const saved = useRef(handler);
  saved.current = handler;
  useEffect(() => {
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && saved.current(e);
    const onKey = (e) => e.key === "Escape" && saved.current(e);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref]);
}

/* ---------- fade-in on scroll ---------- */
export function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown];
}

/* ---------- infinite scroll sentinel ---------- */
export function useInfiniteScroll(onReach, enabled = true) {
  const ref = useRef(null);
  const cb = useRef(onReach);
  cb.current = onReach;
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && cb.current(), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);
  return ref;
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Memento` : "Memento — Discover & Book Memorable Experiences";
  }, [title]);
}

/* ---------- catalog with blended user ratings ---------- */
export function useCatalog() {
  const catalog = useSelector(selectCatalog);
  const reviews = useSelector(selectReviews);
  return useMemo(
    () =>
      catalog.map((item) => {
        const { rating, count } = blendRating(item, reviews);
        return { ...item, rating, reviewCount: count };
      }),
    [catalog, reviews]
  );
}

export function useItem(id) {
  return useCatalog().find((i) => i.id === id);
}

/* ---------- typed dispatch helper ---------- */
export function useAppDispatch() {
  return useDispatch();
}

/* ---------- generic async fetch with retry + abort ---------- */
export function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(asyncFn);
  fnRef.current = asyncFn;
  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current(ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setState({ data, loading: false, error: null }))
      .catch((err) => !ctrl.signal.aborted && setState({ data: null, loading: false, error: err.message || "Something went wrong" }));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const retry = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, retry };
}

/* ---------- periodic in-website calendar reminder checker ---------- */
export function useCalendarReminders(userEmail, toast) {
  useEffect(() => {
    if (!toast) return;
    const check = () => {
      checkDueReminders(userEmail, (event, remainingMinutes) => {
        const timeText =
          remainingMinutes <= 1
            ? "is starting now"
            : remainingMinutes < 60
            ? `starts in ${remainingMinutes} minutes`
            : `starts in ${Math.round(remainingMinutes / 60)} hour(s)`;

        toast.info(
          `🔔 Reminder: "${event.title}" ${timeText}${event.location || event.venue ? ` at ${event.location || event.venue}` : ""}!`
        );
      });
    };

    check();
    const interval = setInterval(check, 15000); // checks every 15 seconds
    return () => clearInterval(interval);
  }, [userEmail, toast]);
}

