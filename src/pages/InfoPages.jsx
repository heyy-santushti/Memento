import { useState } from "react";
import { Link } from "react-router-dom";
import { Field, Reveal } from "../components/ui";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import { useDocumentTitle } from "../hooks";
import { useToast } from "../context/ToastContext";
import { getStoredValue, saveValue } from "../utils/storage";
import { validate, required, email, minLen } from "../utils/validators";

const FAQS = [
  ["Is Memento free to use?", "Yes — table reservations, browsing, favorites and reviews are free. You only pay for tickets or classes you book."],
  ["Are payments real?", "Checkout validates your payment details securely without charging real money."],
  ["Where is my data stored?", "Favorites, bookings and reviews are saved in your browser's localStorage. Nothing leaves your device."],
  ["Can I cancel a booking or table reservation?", "Yes. Go to Dashboard → Bookings and press Cancel on any upcoming reservation or booking."],
];

export function AboutPage() {
  useDocumentTitle("About");
  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "About" }]} />
      <header className="page-head"><div><p className="eyebrow">OUR STORY</p><h1>Made for memorable moments.</h1><p className="lead">Memento is a premier table reservation and experiences booking platform for Chandigarh, Zirakpur and Panchkula — reserve tables at top dining spots, book cinema & live event tickets, and discover enriching activities.</p></div></header>

      <div className="stat-grid">
        {[["5", "Categories"], ["30+", "Curated places"], ["3", "Cities"], ["100%", "Free to browse"]].map(([n, l], i) => (
          <Reveal key={l} delay={i * 80} className="stat"><strong>{n}</strong><small>{l}</small></Reveal>
        ))}
      </div>

      <section className="section flush">
        <h2>What we believe</h2>
        <div className="steps-grid">
          {[["🌱", "Local first", "We spotlight the studios, cafés and stages that make the Tricity special."], ["🤝", "Honest reviews", "Real ratings from real guests help you decide with confidence."], ["⚡", "Zero friction", "From idea to confirmed booking in under a minute."]].map(([i, h, p], k) => (
            <Reveal key={h} delay={k * 90} className="step-card"><span className="step-icon" aria-hidden="true">{i}</span><h3>{h}</h3><p>{p}</p></Reveal>
          ))}
        </div>
      </section>

      <section className="section flush">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">{FAQS.map(([q, a]) => <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>

      <div className="cta-actions"><Link to="/contact" className="btn btn-primary">Get in touch</Link><Link to="/explore" className="btn btn-ghost">Start exploring</Link></div>
    </div>
  );
}

export function ContactPage() {
  useDocumentTitle("Contact");
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", topic: "General question", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: "" })); };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: required("Name"), email, message: minLen(15, "Message") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    saveValue("memento_messages", [...getStoredValue("memento_messages", []), { ...form, at: new Date().toISOString() }]);
    setSent(true);
    toast.success("Message sent — we'll reply within 24 hours");
  };

  return (
    <div className="page">
      <Breadcrumbs trail={[{ label: "Contact" }]} />
      <header className="page-head"><div><p className="eyebrow">SAY HELLO</p><h1>Contact us</h1><p className="lead">Questions, partnership ideas or want to list your venue? We'd love to hear from you.</p></div></header>
      <div className="booking-layout">
        <section className="panel">
          {sent ? (
            <div className="empty-state"><div className="empty-icon">💌</div><h3>Thanks, {form.name.split(" ")[0]}!</h3><p>Your message is on its way to the Memento team.</p><button className="btn btn-ghost" onClick={() => { setSent(false); setForm({ name: "", email: "", topic: "General question", message: "" }); }}>Send another</button></div>
          ) : (
            <form className="form-stack" onSubmit={submit} noValidate>
              <div className="form-row"><Field label="Your name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" /><Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" /></div>
              <Field as="select" label="Topic" value={form.topic} onChange={set("topic")}>{["General question", "List my venue", "Report a problem", "Partnership"].map((t) => <option key={t}>{t}</option>)}</Field>
              <Field as="textarea" rows={5} label="Message" value={form.message} onChange={set("message")} error={errors.message} hint={`${form.message.length} characters`} />
              <div><button className="btn btn-primary btn-lg">Send message</button></div>
            </form>
          )}
        </section>
        <aside className="panel summary">
          <h3>Find us</h3>
          <ul className="contact-list"><li>📍 Sector 17, Chandigarh</li><li>✉️ hello@memento.app</li><li>📞 +91 98765 43210</li><li>🕘 Mon–Sat, 10 AM – 7 PM</li></ul>
        </aside>
      </div>
    </div>
  );
}
