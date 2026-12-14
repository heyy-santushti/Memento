import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CATEGORIES, CITIES } from "../config/env";
import { usePrefs } from "../context/ui";
import { useAuth } from "../context/auth";
import { useCart, useFavorites } from "../context/data";
import Img from "./Img";
import { assetUrl } from "../utils/format";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme, city, setCity } = usePrefs();
  const { user, logout, notifications, markRead } = useAuth();
  const favorites = useFavorites().count;
  const cartCount = useCart().count;
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setMenuOpen(false);
    setBellOpen(false);
  }, [pathname]);

  return (
    <header className="navbar">
      <Link className="logo" to="/">
        Memento
      </Link>

      <button className="icon-button burger" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Menu">
        ☰
      </button>

      <nav className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="Main">
        <NavLink to="/" end>Home</NavLink>
        {CATEGORIES.map((c) => (
          <NavLink key={c.type} to={c.path}>{c.label}</NavLink>
        ))}
        <NavLink to="/explore">Explore</NavLink>
        <NavLink to="/weekend">Weekend</NavLink>
        <NavLink to="/wishlist" className="nav-wish" aria-label={`Wishlist (${favorites})`}>
          Wishlist{favorites > 0 && <span className="nav-count">{favorites}</span>}
        </NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>

      <div className="nav-actions">
        <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button className="icon-button" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
        <Link className="icon-button" to="/cart" aria-label={`Cart (${cartCount})`}>
          🛒{cartCount > 0 && <span className="count">{cartCount}</span>}
        </Link>

        {user ? (
          <>
            <button
              className="icon-button"
              aria-label={`Notifications (${unread} unread)`}
              aria-expanded={bellOpen}
              onClick={() => {
                setBellOpen((o) => !o);
                if (bellOpen) markRead();
              }}
            >
              🔔{unread > 0 && <span className="count">{unread}</span>}
            </button>
            {bellOpen && (
              <div className="popover">
                <div className="row between">
                  <strong>Notifications</strong>
                  <button className="link" onClick={markRead}>Mark all read</button>
                </div>
                {notifications.length === 0 && <p>Nothing yet.</p>}
                {notifications.slice(0, 8).map((n) => (
                  <Link key={n.id} to={n.link} className={n.read ? "" : "unread"}>
                    <strong>{n.title}</strong>
                    <span>{n.body}</span>
                  </Link>
                ))}
              </div>
            )}
            <span className="hello">Hi, {user.name.split(" ")[0]}</span>
            <Link className="avatar" to="/dashboard" title="My dashboard" aria-label="My dashboard">
              {user.avatar ? <Img src={assetUrl(user.avatar)} alt="" /> : user.name[0].toUpperCase()}
            </Link>
            {user.role === "admin" && <Link className="button ghost small" to="/admin">Admin</Link>}
            <button className="button ghost small" onClick={() => { navigate("/"); logout(); }}>Logout</button>
          </>
        ) : (
          <Link className="button small" to="/login">Log In</Link>
        )}
      </div>
    </header>
  );
}
