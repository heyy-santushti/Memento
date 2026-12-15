import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../context/ui";
import { useSeo } from "../hooks";

export function About() {
  useSeo("About");
  return (
    <div className="about-page">
      <section className="about-hero">
        <p className="eyebrow">ABOUT MEMENTO</p>
        <h1>Make every moment memorable.</h1>
        <p>Memento helps you discover concerts, comedy, workshops, cultural experiences and nightlife happening across Chandigarh, Zirakpur and Panchkula.</p>
      </section>
      <section className="about-content">
        <div className="about-copy">
          <p className="eyebrow">WHY MEMENTO</p>
          <h2>Your local guide to things worth doing.</h2>
          <p>Instead of searching across multiple places, Memento brings upcoming experiences together in one simple, beautiful space. Browse by city, explore upcoming events, save your wishlist and book your next outing.</p>
          <p>Whether you are planning your weekend or looking for something to do tonight, Memento is designed to help you find the moments you will remember.</p>
          <Link className="button" to="/explore">Start exploring</Link>
        </div>
        <div className="about-values">
          {[
            ["01", "Discover", "Find experiences happening around the Tricity."],
            ["02", "Save", "Keep the events you love in your wishlist."],
            ["03", "Experience", "Turn plans into memorable moments."],
          ].map(([no, title, text]) => (
            <div key={no}>
              <span>{no}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Contact() {
  useSeo("Contact");
  const toast = useToast();
  const [form, setForm] = useState({ subject: "", message: "" });
  const submit = (e) => {
    e.preventDefault();
    if (!form.message.trim()) return toast("Write a message first", "error");
    window.location.href = `mailto:hello@memento.example?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`;
    toast("Opening your email app", "info");
  };
  return (
    <div className="container narrow">
      <h1>Contact us</h1>
      <form className="panel form" onSubmit={submit}>
        <label>Subject<input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
        <label>Message<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        <button className="button">Send email</button>
      </form>
    </div>
  );
}

export function NotFound() {
  useSeo("Page not found");
  return <div className="state"><h1>404</h1><p>That page does not exist.</p><Link className="button" to="/">Go home</Link></div>;
}
