import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchLiveEvents } from "../store/slices";
import { useDebounce, useDocumentTitle } from "../hooks";
import { usePreferences } from "../context/ThemeContext";
import { filterItems } from "../utils/filters";
import ItemCard from "../components/shared/ItemCard";
import SearchBar from "../components/shared/SearchBar";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { CardSkeleton, EmptyState, ErrorState } from "../components/ui";

/* Redux async thunk state: idle / loading / succeeded / failed */
export default function LiveEventsPage() {
  useDocumentTitle("Live events");
  const dispatch = useDispatch();
  const { live, status, error, updatedAt } = useSelector((s) => s.catalog);
  const { city } = usePreferences();
  const [q, setQ] = useState("");
  const dq = useDebounce(q);
  useEffect(() => { if (status === "idle") dispatch(fetchLiveEvents()); }, [status, dispatch]);

  const list = useMemo(() => filterItems(live, { q: dq, city, sort: "date" }), [live, dq, city]);

  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "Live events" }]} />
      <header className="page-head" style={{ "--c": "#e5484d" }}>
        <span className="page-emoji" aria-hidden="true">📡</span>
        <div>
          <p className="eyebrow">FETCHED LIVE · THE STAGE TIME</p>
          <h1>Live events in {city === "All Tricity" ? "the Tricity" : city}</h1>
          <p className="lead">Real, upcoming listings pulled from the web every 5 minutes.</p>
        </div>
        <button className="btn btn-ghost" disabled={status === "loading"} onClick={() => dispatch(fetchLiveEvents())}>{status === "loading" ? "Refreshing…" : "↻ Refresh"}</button>
      </header>

      <SearchBar value={q} onChange={setQ} placeholder="Search live events…" />
      {updatedAt && <p className="muted small">Last updated {new Date(updatedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>}

      {status === "loading" && live.length === 0 ? <CardSkeleton count={6} />
        : status === "failed" && live.length === 0 ? <ErrorState message={`${error} The curated listings in Explore are always available.`} onRetry={() => dispatch(fetchLiveEvents())} />
        : list.length === 0 ? <EmptyState icon="📡" title="No live events match" text={`Nothing found in ${city}. Try another city or clear the search.`} />
        : <div className="card-grid">{list.map((e, i) => <ItemCard key={e.id} item={e} index={i % 9} />)}</div>}
    </div>
  );
}
