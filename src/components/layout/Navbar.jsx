import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { CATEGORIES, ALL_CITIES, cities } from "../../data/constants";
import { useAuth } from "../../context/AuthContext";
import { usePreferences } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import { Dropdown } from "../ui";
import { initials } from "../../utils/format";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, city, setCity } = usePreferences();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const favCount = useSelector((s) => s.favorites.length);
  const cartCount = useSelector((s) => s.cart.reduce((a, l) => a + l.qty, 0));

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("no-scroll-mobile", menuOpen);
    return () => document.body.classList.remove("no-scroll-mobile");
  }, [menuOpen]);

  const doLogout = () => {
    logout();
    toast.info("You've been logged out");
    navigate("/");
  };

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        <Link to="/" className="logo" aria-label="Memento home">
          <span className="logo-mark" aria-hidden="true">M</span>emento
        </Link>

        <button className="hamburger" aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuOpen((o) => !o)}>
          <span /><span /><span />
        </button>

        <nav id="primary-nav" className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="Primary">
          <NavLink to="/" end>Home</NavLink>
          <Dropdown label="Categories" align="left" trigger={<>Categories <span aria-hidden="true">▾</span></>}>
            {CATEGORIES.map((c) => (
              <Link role="menuitem" key={c.slug} to={`/category/${c.slug}`}>{c.emoji} {c.label}</Link>
            ))}
            <Link role="menuitem" to="/explore">✨ Explore everything</Link>
          </Dropdown>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/live">Live Events</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>

          <div className="nav-mobile-extras">
            <label className="mobile-city">
              <span className="sr-only">Select location</span>
              <select className="city-select" value={city} onChange={(e) => setCity(e.target.value)}>
                {[ALL_CITIES, ...cities].map((c) => <option key={c} value={c}>📍 {c}</option>)}
              </select>
            </label>
            <Link to="/calendar">📅 Calendar</Link>
            <Link to="/favorites">♥ Favorites ({favCount})</Link>
            {CATEGORIES.map((c) => <Link key={c.slug} to={`/category/${c.slug}`}>{c.emoji} {c.short}</Link>)}
          </div>
        </nav>

        <div className="nav-actions">
          <label className="city-select-wrap">
            <span className="sr-only">Select location</span>
            <select className="city-select" value={city} onChange={(e) => { setCity(e.target.value); toast.info(`Showing ${e.target.value}`); }}>
              {[ALL_CITIES, ...cities].map((c) => <option key={c} value={c}>📍 {c}</option>)}
            </select>
          </label>

          <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title="Toggle theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          <Link className="icon-btn badge-wrap fav-link" to="/favorites" aria-label={`Favorites (${favCount})`}>
            ♥{favCount > 0 && <span className="nav-count">{favCount}</span>}
          </Link>
          <Link className="icon-btn badge-wrap" to="/cart" aria-label={`Cart (${cartCount} items)`}>
            🛒{cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>

          {user ? (
            <Dropdown label="Account menu" trigger={<span className="avatar sm">{user.avatar && user.avatar !== "🙂" ? user.avatar : initials(user.name)}</span>}>
              <div className="menu-head"><strong>{user.name}</strong><small>{user.email}</small></div>
              <Link role="menuitem" to="/dashboard">👤 Dashboard</Link>
              <Link role="menuitem" to="/calendar">📅 Calendar</Link>
              <Link role="menuitem" to="/dashboard/bookings">🎟️ My bookings</Link>
              <Link role="menuitem" to="/favorites">♥ Favorites</Link>
              <Link role="menuitem" to="/dashboard/settings">⚙ Settings</Link>
              <button role="menuitem" onClick={doLogout}>↩ Log out</button>
            </Dropdown>
          ) : (
            <Link className="btn btn-primary btn-sm" to="/login" state={{ from: location.pathname }}>Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
