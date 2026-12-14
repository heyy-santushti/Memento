import { useEffect, useRef, useState } from "react";

/* Fade a block in when it scrolls into view. */
export function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (shown || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setShown(true), { threshold: 0.05 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [shown]);

  return [ref, shown];
}

/* Per page title and meta description. */
export function useSeo(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Memento` : "Memento | Discover and book experiences in the Tricity";
    if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}
