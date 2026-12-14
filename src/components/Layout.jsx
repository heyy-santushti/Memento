import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { CATEGORIES } from "../config/env";
import { usePrefs } from "../context/ui";
import { useItems } from "../context/data";
import { track } from "../utils/analytics";

const NAMES = {
  explore: "Explore", weekend: "Weekend", favorites: "Wishlist", wishlist: "Wishlist", cart: "Cart", dashboard: "Dashboard",
  admin: "Admin", login: "Log in", about: "About", contact: "Contact", book: "Booking", confirmation: "Confirmation", shared: "Shared list",
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const { items } = useItems();
  const [root, id] = pathname.split("/").filter(Boolean);
  if (!root) return null;

  const crumbs = [{ to: "/", label: "Home" }];
  const item = (root === "item" || root === "book") && items.find((i) => i.id === id);
  const category = CATEGORIES.find((c) => c.path === `/${root}` || c.type === item?.type);
  if (category) crumbs.push({ to: category.path, label: category.label });
  if (item) crumbs.push({ to: `/item/${item.id}`, label: item.name });
  if (!category && NAMES[root]) crumbs.push({ to: pathname, label: NAMES[root] });
  if (root === "book") crumbs.push({ to: pathname, label: "Booking" });

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {crumbs.map((c, i) =>
        i === crumbs.length - 1 ? (
          <span key={i} aria-current="page">{c.label}</span>
        ) : (
          <Link key={i} to={c.to}>{c.label}</Link>
        ),
      )}
    </nav>
  );
}

export function ScrollAndTrack() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    track("page_view", { page_path: pathname });
  }, [pathname]);
  return null;
}

export function Footer() {
  const { setCity } = usePrefs();
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <div className="logo">Memento</div>
          <p>Your guide to memorable experiences around the Tricity.</p>
        </div>
        <div>
          <h4>Explore</h4>
          {CATEGORIES.map((c) => (
            <Link key={c.type} to={c.path}>{c.title}</Link>
          ))}
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Locations</h4>
          {["Chandigarh", "Zirakpur", "Panchkula"].map((c) => (
            <Link key={c} to="/explore" onClick={() => setCity(c)}>{c}</Link>
          ))}
        </div>
        <div>
          <h4>Social</h4>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://wa.me/?text=Check%20out%20Memento" target="_blank" rel="noreferrer">WhatsApp</a>
          <a href="https://x.com/" target="_blank" rel="noreferrer">X</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Memento</span>
        <span>Events link to public listings. Food, films, workshops and classes are samples.</span>
      </div>
    </footer>
  );
}
