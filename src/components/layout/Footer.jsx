import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, cities } from "../../data/constants";
import { usePreferences } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import { email as emailRule } from "../../utils/validators";

export default function Footer() {
  const { setCity } = usePreferences();
  const toast = useToast();
  const [mail, setMail] = useState("");
  const [err, setErr] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    const msg = emailRule(mail);
    setErr(msg);
    if (msg) return;
    toast.success("Subscribed! Look out for weekend picks 💌");
    setMail("");
  };

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-about">
          <div className="logo"><span className="logo-mark" aria-hidden="true">M</span>emento</div>
          <p>Your guide to memorable experiences around the Tricity — restaurants, movies, events, workshops and experiences in one place.</p>
          <form onSubmit={subscribe} noValidate className="newsletter" aria-label="Newsletter">
            <input type="email" placeholder="Your email for weekend picks" value={mail} onChange={(e) => { setMail(e.target.value); setErr(""); }} aria-label="Email address" />
            <button className="btn btn-accent btn-sm">Subscribe</button>
          </form>
          {err && <small className="footer-err" role="alert">{err}</small>}
        </div>

        <nav aria-label="Categories">
          <h4>Categories</h4>
          {CATEGORIES.map((c) => <Link key={c.slug} to={`/category/${c.slug}`}>{c.emoji} {c.short}</Link>)}
        </nav>

        <nav aria-label="Company">
          <h4>Memento</h4>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/live">Live events</Link>
          <Link to="/dashboard">My dashboard</Link>
        </nav>

        <nav aria-label="Locations">
          <h4>Locations</h4>
          {cities.map((c) => (
            <Link key={c} to="/explore" onClick={() => setCity(c)}>📍 {c}</Link>
          ))}
          <h4 className="social-h">Follow</h4>
          <div className="social">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X (Twitter)">X</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">YT</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">in</a>
          </div>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Memento</span>
        <span>Made for memorable moments.</span>
      </div>
    </footer>
  );
}
