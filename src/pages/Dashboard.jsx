import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { usePrefs, useToast } from "../context/ui";
import { useFavorites, useItems } from "../context/data";
import { BookingsTable, StatCard } from "../components/dashboard";
import Img from "../components/Img";
import { copyText } from "../components/ShareButtons";
import { payWithRazorpay } from "../utils/razorpay";
import { urlBase64ToUint8Array } from "../utils/push";
import { assetUrl, formatDate, formatPrice, localDate } from "../utils/format";
import { FavoritesList } from "./Favorites";
import { useSeo } from "../hooks";

const TABS = ["profile", "bookings", "favorites", "reviews", "membership", "settings"];

export default function Dashboard() {
  useSeo("My dashboard");
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "profile";
  const { user, setUser, orderPing, notifications } = useAuth();
  const { count: savedCount } = useFavorites();
  const { reload } = useItems();
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [outbox, setOutbox] = useState([]);

  const load = useCallback(async () => {
    try {
      const [b, r, o] = await Promise.all([
        api("/bookings", { fresh: true }),
        api("/me/reviews", { fresh: true }),
        api("/me/outbox", { fresh: true }),
      ]);
      setBookings(b.bookings);
      setReviews(r.reviews);
      setOutbox(o.messages);
    } catch (err) {
      toast(err.message, "error");
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load, orderPing, notifications.length]);

  const today = localDate();
  const upcoming = bookings.filter((b) => b.date >= today && b.status === "confirmed" && b.orderStatus !== "delivered");
  const past = bookings.filter((b) => !upcoming.includes(b));

  async function cancel(id) {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await api(`/bookings/${id}/cancel`, { method: "POST" });
      toast("Booking cancelled");
      load();
      reload();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  const actions = {
    render: (b) => (
      <>
        <Link className="button ghost small" to={`/confirmation/${b.id}`}>View</Link>
        {upcoming.includes(b) && (!b.orderStatus || b.orderStatus === "placed") && (
          <button className="button ghost small" onClick={() => cancel(b.id)}>Cancel</button>
        )}
      </>
    ),
  };

  return (
    <div className="container">
      <h1>Hi, {user.name}</h1>
      <div className="stats">
        <StatCard label="Upcoming" value={upcoming.length} />
        <StatCard label="All bookings" value={bookings.length} />
        <StatCard label="Wishlist" value={savedCount} />
        <StatCard label="Reviews" value={reviews.length} />
      </div>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setParams({ tab: t })}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "profile" && <Profile user={user} setUser={setUser} />}
      {tab === "bookings" && (
        <>
          <h2>Upcoming</h2>
          <BookingsTable bookings={upcoming} actions={actions} empty="Nothing coming up." />
          <h2>Past and cancelled</h2>
          <BookingsTable bookings={past} actions={actions} empty="No history yet." />
        </>
      )}
      {tab === "favorites" && <FavoritesList />}
      {tab === "reviews" &&
        (reviews.length ? reviews.map((r) => (
          <div key={r.id} className="panel review">
            <Link to={`/item/${r.itemId}`}><strong>{r.title}</strong></Link> <span className="rating">{"★".repeat(r.rating)}</span> <small>{formatDate(r.date)}</small>
            <p>{r.comment}</p>
          </div>
        )) : <p className="state">You have not reviewed anything yet.</p>)}
      {tab === "membership" && <Membership user={user} setUser={setUser} />}
      {tab === "settings" && <Settings user={user} setUser={setUser} outbox={outbox} />}
    </div>
  );
}

function Profile({ user, setUser }) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");

  async function save(e) {
    e.preventDefault();
    try {
      setUser((await api("/me", { method: "PUT", body: { name, phone } })).user);
      toast("Profile saved");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    try {
      setUser((await api("/me/avatar", { method: "POST", form })).user);
      toast("Photo updated");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <form className="panel form" onSubmit={save}>
      <div className="row">
        <span className="avatar big">{user.avatar ? <Img src={assetUrl(user.avatar)} alt="Your avatar" /> : user.name[0].toUpperCase()}</span>
        <label>Profile photo (max 2 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} /></label>
      </div>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /></label>
      <p>Email: {user.email}</p>
      <button className="button">Save profile</button>
    </form>
  );
}

function Membership({ user, setUser }) {
  const toast = useToast();
  const [config, setConfig] = useState(null);
  const [reward, setReward] = useState(0);
  useEffect(() => {
    api("/config").then(setConfig).catch(() => {});
    api("/me", { fresh: true }).then((d) => setReward(d.rewardBalance)).catch(() => {});
  }, []);

  async function upgrade() {
    try {
      let result = await api("/me/membership", { method: "POST", body: {} });
      if (result.order) {
        const paid = await payWithRazorpay(config.razorpayKeyId, result.order, user, "Premium membership");
        result = await api("/me/membership", { method: "POST", body: { orderId: result.order.id, ...paid } });
      }
      setUser(result.user);
      toast("Welcome to Premium!");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  const link = `${window.location.origin}/login`;
  return (
    <div className="split">
      <div className="panel">
        <h2>{user.membership === "premium" ? "⭐ Premium member" : "Memento Premium"}</h2>
        <ul><li>10% off every booking</li><li>Free food delivery</li></ul>
        {user.membership !== "premium" && (
          <button className="button" onClick={upgrade} disabled={!config}>
            Upgrade for {formatPrice(config?.premiumPrice ?? 499)}{config?.payments === "demo" ? " (demo)" : ""}
          </button>
        )}
      </div>
      <div className="panel">
        <h2>Refer friends</h2>
        <p>Your code: <strong className="code">{user.referralCode}</strong></p>
        <p>A friend gets ₹100 off one booking with it, and you get ₹100 off your next one.</p>
        <p>Your reward balance: <strong>₹{reward}</strong></p>
        <button className="button ghost" onClick={async () => toast((await copyText(`Join Memento at ${link} and use code ${user.referralCode}`)) ? "Invite copied" : "Copy the code shown above", "info")}>
          Copy invite
        </button>
      </div>
    </div>
  );
}

function Settings({ user, setUser, outbox }) {
  const toast = useToast();
  const { theme, toggleTheme } = usePrefs();
  const [settings, setSettings] = useState({ email: true, sms: false, push: true, ...user.settings });
  const [passwords, setPasswords] = useState({ currentPassword: "", password: "" });

  async function update(body, message) {
    try {
      setUser((await api("/me", { method: "PUT", body })).user);
      toast(message);
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    }
  }

  async function enablePush() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("Push is not supported in this browser");
      if ((await Notification.requestPermission()) !== "granted") throw new Error("Notification permission was not given");
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) throw new Error("Push works in the production build (npm run build && npm start)");
      const { vapidPublicKey } = await api("/config");
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) });
      await api("/me/push", { method: "POST", body: { subscription } });
      toast("Push notifications enabled");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="panel form">
        <h2>Preferences</h2>
        {[["email", "Email receipts and reminders"], ["sms", "SMS reminders (needs a phone number)"], ["push", "Push notifications"]].map(([key, label]) => (
          <label key={key} className="check">
            <input type="checkbox" checked={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })} /> {label}
          </label>
        ))}
        <div className="row">
          <button className="button" onClick={() => update({ settings }, "Preferences saved")}>Save preferences</button>
          <button className="button ghost" onClick={enablePush}>Enable browser push</button>
          <button className="button ghost" onClick={toggleTheme}>{theme === "dark" ? "Light mode" : "Dark mode"}</button>
        </div>
      </div>
      <form className="panel form" onSubmit={async (e) => { e.preventDefault(); if (await update(passwords, "Password changed")) setPasswords({ currentPassword: "", password: "" }); }}>
        <h2>Change password</h2>
        <label>Current password<input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} /></label>
        <label>New password<input type="password" value={passwords.password} onChange={(e) => setPasswords({ ...passwords, password: e.target.value })} /></label>
        <button className="button">Change password</button>
      </form>
      <div className="panel">
        <h2>Message outbox</h2>
        <p className="hint">Emails and SMS appear here when no SMTP or Twilio keys are set.</p>
        {outbox.map((m) => (
          <details key={m.id}><summary>{m.channel.toUpperCase()}: {m.subject} → {m.to}</summary><pre>{m.text}</pre></details>
        ))}
      </div>
    </>
  );
}
