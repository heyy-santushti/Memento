import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES, carouselSlides } from "../data/constants";
import { useCatalog, useDocumentTitle } from "../hooks";
import { usePreferences } from "../context/ThemeContext";
import ItemCard from "../components/shared/ItemCard";
import SearchBar from "../components/shared/SearchBar";
import { Reveal, SectionHead, Tabs } from "../components/ui";
import { formatDate } from "../utils/format";
import { filterItems } from "../utils/filters";

function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { city } = usePreferences();
  const total = carouselSlides.length;

  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 5500);
    return () => clearInterval(t);
  }, [paused, next]);

  const go = (value) => navigate(`/explore${value.trim() ? `?q=${encodeURIComponent(value.trim())}` : ""}`);

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured experiences" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {carouselSlides.map((s, i) => (
        <div key={s.title} className={`hero-slide ${i === index ? "active" : ""}`} style={{ backgroundImage: `url("${s.image}")` }} aria-hidden={i !== index} />
      ))}
      <div className="hero-overlay" />

      <div className="hero-content">
        <p className="eyebrow light">MEMENTO · {city.toUpperCase()}</p>
        <h1 key={index} className="hero-title">{carouselSlides[index].title}</h1>
        <p className="hero-text">{carouselSlides[index].text}</p>

        <SearchBar large value={q} onChange={setQ} onSubmit={go} placeholder={`Search restaurants, movies, events, experiences in ${city}…`} shortcut />

        <div className="hero-quick" aria-label="Quick category links">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`} className="quick-link" style={{ "--c": c.color }}>
              <span aria-hidden="true">{c.emoji}</span> {c.short}
            </Link>
          ))}
        </div>
      </div>

      <button className="carousel-arrow left" onClick={prev} aria-label="Previous slide">‹</button>
      <button className="carousel-arrow right" onClick={next} aria-label="Next slide">›</button>
      <div className="carousel-dots">
        {carouselSlides.map((s, i) => (
          <button key={s.title} className={i === index ? "active" : ""} onClick={() => setIndex(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  useDocumentTitle("");
  const items = useCatalog();
  const { city } = usePreferences();
  const [tab, setTab] = useState("food");
  const trendRef = useRef(null);

  const inCity = useMemo(() => filterItems(items, { city }), [items, city]);
  const trending = useMemo(() => [...inCity].sort((a, b) => b.popularity - a.popularity).slice(0, 8), [inCity]);
  const featured = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.slug === tab);
    const limit = cat.type === "food" ? 12 : 6;
    return inCity.filter((i) => i.type === cat.type).sort((a, b) => b.rating - a.rating).slice(0, limit);
  }, [inCity, tab]);
  const thisWeek = useMemo(() => filterItems(items, { city, date: "week", sort: "date" }).filter((i) => i.date && i.type !== "movie").slice(0, 4), [items, city]);
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.type, inCity.filter((i) => i.type === c.type).length])), [inCity]);

  const scrollTrend = (dir) => trendRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });

  return (
    <>
      <Hero />

      {/* CATEGORY SHOWCASE */}
      <section className="section" aria-labelledby="cats-h">
        <SectionHead eyebrow="BROWSE BY MOOD" title="What are you in the mood for?" />
        <h2 id="cats-h" className="sr-only">Categories</h2>
        <div className="category-grid">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.slug} delay={i * 70}>
              <Link to={`/category/${c.slug}`} className="category-tile" style={{ "--c": c.color }}>
                <span className="tile-emoji" aria-hidden="true">{c.emoji}</span>
                <strong>{c.short}</strong>
                <small>{c.blurb}</small>
                <span className="tile-count">{counts[c.type]} places →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED WITH TABS */}
      <section className="section alt">
        <SectionHead
          eyebrow="HAND-PICKED & POPULAR"
          title={`Featured in ${city === "All Tricity" ? "the Tricity" : city}`}
          action={
            <Link className="text-btn" to={`/category/${tab}`}>
              {tab === "food" ? "View all restaurants →" : `View all ${CATEGORIES.find((c) => c.slug === tab).short} →`}
            </Link>
          }
        />
        <Tabs tabs={CATEGORIES.map((c) => ({ id: c.slug, label: `${c.emoji} ${c.short}` }))} active={tab} onChange={setTab}>
          {featured.length ? (
            <>
              <div className="card-grid">{featured.map((it, i) => <ItemCard key={it.id} item={it} index={i} />)}</div>
              <div style={{ textAlign: "center", marginTop: "32px" }}>
                <Link className="btn btn-outline-primary btn-lg" to={`/category/${tab}`}>
                  {tab === "food" ? "View All Restaurants →" : `Explore All ${CATEGORIES.find((c) => c.slug === tab).short} →`}
                </Link>
              </div>
            </>
          ) : (
            <p className="muted pad">Nothing in {city} for this category yet — try <Link to="/explore">All Tricity</Link>.</p>
          )}
        </Tabs>
      </section>

      {/* TRENDING */}
      <section className="section" aria-labelledby="trend-h">
        <SectionHead
          eyebrow="🔥 POPULAR RIGHT NOW"
          title="Trending now"
          action={
            <div className="row-arrows">
              <button className="icon-btn" aria-label="Scroll left" onClick={() => scrollTrend(-1)}>‹</button>
              <button className="icon-btn" aria-label="Scroll right" onClick={() => scrollTrend(1)}>›</button>
            </div>
          }
        />
        <h2 id="trend-h" className="sr-only">Trending</h2>
        <div className="scroll-row" ref={trendRef} tabIndex={0} aria-label="Trending items">
          {trending.map((it, i) => (
            <div className="scroll-item" key={it.id}>
              <span className="rank">#{i + 1}</span>
              <ItemCard item={it} />
            </div>
          ))}
        </div>
      </section>

      {/* THIS WEEK */}
      {thisWeek.length > 0 && (
        <section className="section alt">
          <SectionHead eyebrow="COMING UP" title="This week near you" action={<Link className="text-btn" to="/calendar">See calendar →</Link>} />
          <ul className="agenda">
            {thisWeek.map((it) => (
              <li key={it.id}>
                <Link to={`/item/${it.id}`}>
                  <time dateTime={it.date} className="agenda-date">
                    <strong>{new Date(it.date).getDate()}</strong>
                    <span>{formatDate(it.date, { month: "short" })}</span>
                  </time>
                  <div>
                    <h3>{it.title}</h3>
                    <p>📍 {it.venue}, {it.city}</p>
                  </div>
                  <span className="chip chip-soft">{it.priceLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="section">
        <SectionHead eyebrow="SIMPLE AS 1-2-3" title="How Memento works" />
        <div className="steps-grid">
          {[
            ["🔍", "Discover", "Search or browse five categories with smart filters for price, rating, date and location."],
            ["❤️", "Save & compare", "Favorite what you love and read honest reviews from other guests."],
            ["🎟️", "Book in seconds", "Reserve tables, book tickets, or enroll in experiences — then find everything in your dashboard."],
          ].map(([icon, h, p], i) => (
            <Reveal key={h} delay={i * 90} className="step-card">
              <span className="step-icon" aria-hidden="true">{icon}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <h2>Ready for your next memory?</h2>
        <p>Create a free account to reserve tables, book experiences, save favorites and leave reviews.</p>
        <div className="cta-actions">
          <Link to="/signup" className="btn btn-accent btn-lg">Create free account</Link>
          <Link to="/explore" className="btn btn-outline-light btn-lg">Explore everything</Link>
        </div>
      </section>
    </>
  );
}
