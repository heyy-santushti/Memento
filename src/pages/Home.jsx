import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES, SLIDE_IMAGES } from "../config/env";
import { api } from "../api/client";
import { usePrefs } from "../context/ui";
import { useFavorites, useItems } from "../context/data";
import { useAuth } from "../context/auth";
import CardGrid, { Skeletons } from "../components/CardGrid";
import Calendar from "../components/Calendar";
import { filterItems } from "../utils/filters";
import { useSeo } from "../hooks";

export default function Home() {
  useSeo("", "Food, movies, events, workshops and classes around Chandigarh, Zirakpur and Panchkula.");
  const { city } = usePrefs();
  const { user } = useAuth();
  const { ids } = useFavorites();
  const { items, content, loading, error, reload } = useItems();
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("event");
  const [recommended, setRecommended] = useState([]);
  const banners = content.banners;
  const count = banners.length || 1;

  useEffect(() => {
    const timer = setTimeout(() => setSlide((s) => (s + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [slide, count]);

  const seenKey = ids.join(",");
  useEffect(() => {
    api(`/recommendations?seen=${encodeURIComponent(seenKey)}`)
      .then((d) => setRecommended(d.items))
      .catch(() => setRecommended([]));
  }, [seenKey, user?.id]);

  const local = useMemo(() => filterItems(items, { city }), [items, city]);
  const featured = useMemo(() => content.featured.map((id) => items.find((i) => i.id === id)).filter(Boolean), [items, content]);
  const upcoming = useMemo(() => filterItems(items, { city, type: "event", sort: "date" }), [items, city]);
  const marked = useMemo(() => new Set(upcoming.map((i) => i.date).filter(Boolean)), [upcoming]);
  const openDay = useCallback((date) => date && navigate(`/events?date=${date}`), [navigate]);
  const current = banners[slide % count] || { title: "Find your next memory", text: "" };

  const search = (e) => {
    e.preventDefault();
    navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url("${SLIDE_IMAGES[slide % SLIDE_IMAGES.length]}")` }}>
        <div className="hero-overlay" />
        <button className="arrow left" onClick={() => setSlide((slide - 1 + count) % count)} aria-label="Previous slide">‹</button>
        <button className="arrow right" onClick={() => setSlide((slide + 1) % count)} aria-label="Next slide">›</button>
        <div className="hero-content">
          <p className="hero-small">MEMENTO • {city.toUpperCase()}</p>
          <h1>{current.title}</h1>
          <p>{current.text}</p>
          <Link className="hero-button" to="/events">Explore Events</Link>
          <div className="quick-links">
            {CATEGORIES.map((c) => (
              <Link key={c.type} to={c.path}>{c.label}</Link>
            ))}
          </div>
        </div>
        <div className="dots">
          {banners.map((b, i) => (
            <button key={i} className={i === slide % count ? "active" : ""} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
        <form className="hero-search" onSubmit={search} role="search">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search in ${city}`} aria-label="Search" />
          <button aria-label="Search">→</button>
        </form>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HAPPENING NEAR YOU</p>
            <h2>Events in {city}</h2>
          </div>
          <Link className="text-button" to="/events">View All →</Link>
        </div>
        {loading ? (
          <Skeletons count={3} />
        ) : upcoming.length ? (
          <CardGrid items={upcoming.slice(0, 6)} />
        ) : (
          <div className="state">
            <h3>{error || `No upcoming events found in ${city}`}</h3>
            <button className="button" onClick={() => reload(true)}>Refresh</button>
          </div>
        )}
      </section>

      <section className="experience-section">
        <div className="experience-text">
          <p className="eyebrow">THE TRICITY EXPERIENCE</p>
          <h2>One place for your next great memory.</h2>
          <p>Discover concerts, comedy nights, workshops, cultural experiences, nightlife and more around Chandigarh, Zirakpur and Panchkula.</p>
          <Link className="button" to="/explore">Discover More</Link>
        </div>
        <div className="experience-cards">
          {[
            ["01", "Music", "Live performances and concerts.", "/events?q="],
            ["02", "Comedy", "Laugh your way through the weekend.", "/events?q=comedy"],
            ["03", "Culture", "Art, workshops and local experiences.", "/workshops"],
            ["04", "Nightlife", "Find your next night out.", "/weekend"],
          ].map(([no, title, text, to]) => (
            <Link key={no} to={to}>
              <span>{no}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="container">
        <h2>Browse categories</h2>
        <div className="showcase">
          {CATEGORIES.map((c) => (
            <Link key={c.type} to={c.path} className="panel">
              <span>{c.icon}</span>
              <strong>{c.title}</strong>
              <small>{local.filter((i) => i.type === c.type).length} options</small>
            </Link>
          ))}
        </div>

        {featured.length > 0 && (
          <>
            <h2>Editor's picks</h2>
            <CardGrid items={featured} />
          </>
        )}

        <h2>Featured</h2>
        <div className="tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button key={c.type} role="tab" aria-selected={tab === c.type} className={tab === c.type ? "active" : ""} onClick={() => setTab(c.type)}>
              {c.label}
            </button>
          ))}
        </div>
        {loading ? <Skeletons count={3} /> : <CardGrid items={local.filter((i) => i.type === tab).slice(0, 3)} />}
        {!loading && !local.some((i) => i.type === tab) && <p className="state">Nothing in this category for {city}. Try “All Tricity”.</p>}

        <h2>Trending now</h2>
        {loading ? <Skeletons /> : <CardGrid items={local.slice(0, 6)} />}

        {recommended.length > 0 && (
          <>
            <h2>You might also like</h2>
            <CardGrid items={recommended} />
          </>
        )}

      </div>

      <section className="calendar-section">
        <div>
          <p className="eyebrow">PLAN AHEAD</p>
          <h2>What's on, day by day</h2>
          <p className="hint">Click any date to see events happening that day.</p>
          <Calendar marked={marked} selected="" onSelect={openDay} />
        </div>
      </section>
    </>
  );
}
