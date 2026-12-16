import { useEffect, useRef } from "react";

export default function SearchBar({ value, onChange, placeholder, onSubmit, large, autoFocus, shortcut }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  return (
    <form
      className={`searchbar ${large ? "large" : ""}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
    >
      <span className="search-ico" aria-hidden="true">⌕</span>
      <input ref={ref} type="search" value={value} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && (
        <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => { onChange(""); ref.current?.focus(); }}>×</button>
      )}
      {shortcut && !value && <kbd className="kbd" aria-hidden="true">/</kbd>}
      {onSubmit && <button type="submit" className="btn btn-primary btn-sm search-go">Search</button>}
    </form>
  );
}
