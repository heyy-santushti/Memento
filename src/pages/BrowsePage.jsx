import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { categoryBySlug } from "../data/constants";
import { useCatalog, useDebounce, useDocumentTitle, useInfiniteScroll } from "../hooks";
import { usePreferences } from "../context/ThemeContext";
import { filterItems } from "../utils/filters";
import ItemCard from "../components/shared/ItemCard";
import FilterPanel from "../components/shared/FilterPanel";
import SearchBar from "../components/shared/SearchBar";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { EmptyState } from "../components/ui";
import NotFoundPage from "./NotFoundPage";

const PAGE_SIZE = 12;
const DEFAULTS = { q: "", type: "all", price: "all", rating: 0, date: "any", sort: "popular" };

/* Used for both /explore and /category/:slug */
export default function BrowsePage() {
  const { slug } = useParams();
  const category = slug ? categoryBySlug(slug) : null;
  const [params, setParams] = useSearchParams();
  const { city, setCity } = usePreferences();
  const items = useCatalog();
  const liveStatus = useSelector((s) => s.catalog.status);

  const [filters, setFilters] = useState({ ...DEFAULTS, q: params.get("q") || "", type: params.get("type") || "all" });
  const [visible, setVisible] = useState(PAGE_SIZE);
  const debouncedQ = useDebounce(filters.q, 300);

  const type = category ? category.type : filters.type;
  const title = category ? category.label : "Explore everything";
  useDocumentTitle(title);

  /* reset when the route changes between categories */
  useEffect(() => {
    setFilters((f) => ({ ...DEFAULTS, q: f.q }));
  }, [slug]);

  /* keep ?q= in the URL in sync (shareable links) */
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debouncedQ) next.set("q", debouncedQ);
    else next.delete("q");
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const setFilter = useCallback(
    (key, value) => {
      if (key === "city") setCity(value);
      else setFilters((f) => ({ ...f, [key]: value }));
    },
    [setCity]
  );
  const reset = () => {
    setFilters(DEFAULTS);
    setCity("All Tricity");
    setParams({}, { replace: true });
  };

  const results = useMemo(() => filterItems(items, { ...filters, q: debouncedQ, type, city }), [items, filters, debouncedQ, type, city]);
  useEffect(() => setVisible(PAGE_SIZE), [filters, debouncedQ, city, slug]);

  const shown = results.slice(0, visible);
  const hasMore = visible < results.length;
  const sentinel = useInfiniteScroll(() => setVisible((v) => v + PAGE_SIZE), hasMore);

  const activeCount = [filters.price !== "all", filters.rating > 0, filters.date !== "any", city !== "All Tricity", !category && filters.type !== "all"].filter(Boolean).length;

  if (slug && !category) return <NotFoundPage />;

  return (
    <div className="page">
      <Breadcrumbs trail={category ? [{ label: "Categories", to: "/explore" }, { label: category.label }] : [{ label: "Explore" }]} />

      <header className="page-head" style={category ? { "--c": category.color } : undefined}>
        {category && <span className="page-emoji" aria-hidden="true">{category.emoji}</span>}
        <div>
          <p className="eyebrow">{category ? "CATEGORY" : "DISCOVER"}</p>
          <h1>{title}</h1>
          {category && <p className="lead">{category.blurb}</p>}
        </div>
      </header>

      <SearchBar value={filters.q} onChange={(q) => setFilter("q", q)} placeholder={`Search ${category ? category.short.toLowerCase() : "restaurants, events, experiences"} in ${city}…`} shortcut large />

      <FilterPanel filters={{ ...filters, type, city }} setFilter={setFilter} reset={reset} showType={!category} activeCount={activeCount} />

      <div className="result-bar" aria-live="polite">
        <span><strong>{results.length}</strong> result{results.length !== 1 && "s"}{debouncedQ && <> for “{debouncedQ}”</>} · {city}</span>
        {liveStatus === "loading" && <span className="chip chip-soft">↻ Fetching live events…</span>}
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="No matches found"
          text="Try removing a filter or searching for something else."
          action={<button className="btn btn-primary" onClick={reset}>Reset filters</button>}
        />
      ) : (
        <>
          <div className="card-grid">{shown.map((it, i) => <ItemCard key={it.id} item={it} index={i % PAGE_SIZE} />)}</div>
          {hasMore ? (
            <div className="load-more" ref={sentinel}>
              <button className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE_SIZE)}>Load more ({results.length - visible} left)</button>
            </div>
          ) : (
            results.length > PAGE_SIZE && <p className="end-note">You've reached the end · <Link to="/explore">back to top</Link></p>
          )}
        </>
      )}
    </div>
  );
}
