/* One component drives all five category pages, Explore and Weekend. */
import React, { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../config/env";
import { usePrefs, useToast } from "../context/ui";
import { useItems } from "../context/data";
import CardGrid, { Skeletons } from "../components/CardGrid";
import FilterBar from "../components/FilterBar";
import { DEFAULT_FILTERS, filterItems, isThisWeekend } from "../utils/filters";
import { formatDate } from "../utils/format";
import { useSeo } from "../hooks";

export default function Listing({ type, weekend = false }) {
  const category = CATEGORIES.find((c) => c.type === type);
  const title = category?.title || (weekend ? "Your next weekend" : "Explore everything");
  useSeo(title, `${title} around the Tricity on Memento.`);

  const { city } = usePrefs();
  const toast = useToast();
  const { items, loading, error, live, reload } = useItems();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const day = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "") ? params.get("date") : "";
  const deferredQuery = useDeferredValue(query);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [position, setPosition] = useState(null);

  const base = useMemo(() => {
    let list = items;
    if (type) list = list.filter((i) => i.type === type);
    if (weekend) list = list.filter((i) => isThisWeekend(i.date));
    if (day) list = list.filter((i) => i.date === day);
    return list;
  }, [items, type, weekend, day]);

  const results = useMemo(
    () => filterItems(base, { ...filters, query: deferredQuery, city, position }),
    [base, filters, deferredQuery, city, position],
  );
  const categories = useMemo(
    () => [...new Set(base.filter((i) => filters.type === "all" || i.type === filters.type).map((i) => i.category))].sort(),
    [base, filters.type],
  );
  const areas = useMemo(
    () => [...new Set(base.filter((i) => city === "All Tricity" || i.city === city).map((i) => i.location))].sort(),
    [base, city],
  );

  const change = useCallback((patch) => setFilters((f) => ({ ...f, ...patch })), []);

  const nearMe = useCallback(() => {
    if (!navigator.geolocation) return toast("Your browser cannot share location", "error");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setFilters((f) => ({ ...f, sort: "nearest" }));
      },
      () => toast("Location permission was not given", "error"),
      { timeout: 8000 },
    );
  }, [toast]);

  const refresh = async () => {
    const info = await reload(true);
    if (!info) return;
    if (info.enabled && !info.ok) toast("Live event listings are unavailable right now", "info");
    else toast(info.enabled ? `Updated: ${info.count} live listings` : "Updated");
  };

  return (
    <div className="container">
      <div className="row between">
        <h1>{title}</h1>
        {(!type || type === "event") && <button className="button ghost" onClick={refresh}>↻ Refresh</button>}
      </div>

      <input
        className="search"
        type="search"
        aria-label="Search by name"
        placeholder="Search by name"
        value={query}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value) next.set("q", e.target.value);
          else next.delete("q");
          setParams(next, { replace: true });
        }}
      />
      {day && (
        <div className="row date-filter">
          <strong>Showing {formatDate(day)}</strong>
          <button className="button ghost small" onClick={() => { const next = new URLSearchParams(params); next.delete("date"); setParams(next); }}>
            Clear date filter
          </button>
        </div>
      )}
      <FilterBar filters={filters} onChange={change} categories={categories} areas={areas} showType={!type} onNearMe={nearMe} />

      {type === "event" && live?.enabled && !live.ok && <p className="hint">Live updates could not be loaded; showing the listings saved with the app.</p>}

      {loading ? (
        <Skeletons />
      ) : results.length ? (
        <>
          <p className="hint">{results.length} result{results.length > 1 ? "s" : ""} in {city}</p>
          <CardGrid items={results} />
        </>
      ) : (
        <div className="state">
          <h3>{error || "No matching results"}</h3>
          <p>Change the filters or the city.</p>
          <button className="button" onClick={() => { setFilters(DEFAULT_FILTERS); setParams({}); reload(); }}>Reset</button>
        </div>
      )}
    </div>
  );
}
