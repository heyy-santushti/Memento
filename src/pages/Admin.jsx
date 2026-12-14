import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { useItems } from "../context/data";
import { useToast } from "../context/ui";
import { BarChart, BookingsTable, StatCard } from "../components/dashboard";
import Modal from "../components/Modal";
import { CATEGORIES } from "../config/env";
import { formatPrice, localDate } from "../utils/format";
import { useSeo } from "../hooks";

const TABS = ["analytics", "items", "users", "bookings", "content"];

/* Runs an admin request, shows the result and reloads. */
function useAction(reload) {
  const toast = useToast();
  return async (request, message) => {
    try {
      await request();
      toast(message);
      await reload();
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    }
  };
}

function useAdminData(path) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const load = useCallback(
    () => api(path, { fresh: true }).then(setData).catch((e) => toast(e.message, "error")),
    [path, toast],
  );
  useEffect(() => {
    load();
  }, [load]);
  return [data, load];
}

function Analytics() {
  const [data] = useAdminData("/admin/analytics");
  if (!data) return <div className="panel skeleton tall" />;
  return (
    <>
      <div className="stats">
        <StatCard label="Revenue" value={formatPrice(data.revenue)} hint="confirmed bookings" />
        <StatCard label="Bookings" value={data.bookings} />
        <StatCard label="Users" value={data.users} />
        <StatCard label="Listings" value={data.items} />
      </div>
      <div className="split">
        <BarChart title="Confirmed bookings by type" data={data.byType} />
        <BarChart title="Revenue by type" data={data.revenueByType} format={formatPrice} />
        <BarChart title="Bookings by status" data={data.byStatus} />
        <BarChart title="Most booked (quantity)" data={Object.fromEntries(data.top)} />
      </div>
    </>
  );
}

const menuToText = (menu = []) => menu.map((d) => `${d.name}:${d.price}`).join("\n");
const textToMenu = (text) => text.split("\n").filter((l) => l.includes(":")).map((l) => ({ name: l.slice(0, l.lastIndexOf(":")).trim(), price: Number(l.slice(l.lastIndexOf(":") + 1)) }));

function ItemForm({ item, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    type: "event", name: "", category: "", description: "", city: "Chandigarh", location: "", venue: "", price: 0,
    date: localDate(), capacity: 30, instructor: "", level: "Beginner", schedule: "", artists: "", ...item,
    menuText: menuToText(item?.menu),
  }));
  const input = (key, label, props) => (
    <label>{label}<input value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  );
  const select = (key, label, options, props) => (
    <label>{label}
      <select value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <Modal title={item ? `Edit ${item.name}` : "Add listing"} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); onSave({ ...form, menu: textToMenu(form.menuText) }); }}>
        {select("type", "Type", CATEGORIES.map((c) => c.type), { disabled: Boolean(item) })}
        {input("name", "Name")}
        {input("category", "Category / genre / cuisine")}
        <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {select("city", "City", ["Chandigarh", "Zirakpur", "Panchkula"])}
        {input("location", "Area")}
        {input("venue", "Venue")}
        {input("price", "Price (₹)", { type: "number", min: 0 })}
        {["event", "workshop", "class"].includes(form.type) && (<>{input("date", "Date", { type: "date" })}{input("capacity", "Capacity", { type: "number", min: 1 })}</>)}
        {form.type === "event" && input("artists", "Artists")}
        {["workshop", "class"].includes(form.type) && (<>{input("instructor", "Instructor")}{input("level", "Level")}</>)}
        {form.type === "class" && input("schedule", "Schedule")}
        {form.type === "food" && (<label>Menu, one "Name:Price" per line<textarea value={form.menuText} onChange={(e) => setForm({ ...form, menuText: e.target.value })} /></label>)}
        <button className="button">Save listing</button>
      </form>
    </Modal>
  );
}

function Items() {
  const { items, reload } = useItems();
  const run = useAction(reload);
  const [editing, setEditing] = useState(null);

  async function save(body) {
    const request = () => (editing.item ? api(`/admin/items/${editing.item.id}`, { method: "PUT", body }) : api("/admin/items", { method: "POST", body }));
    if (await run(request, "Listing saved")) setEditing(null);
  }

  function upload(id, file) {
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    run(() => api(`/admin/items/${id}/image`, { method: "POST", form }), "Image uploaded");
  }

  return (
    <>
      <button className="button" onClick={() => setEditing({ item: null })}>+ Add listing</button>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>City</th><th>Price</th><th>Image</th><th>Actions</th></tr></thead>
          <tbody>
            {items.filter((i) => !i.source).map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td><td>{i.type}</td><td>{i.city}</td><td>{formatPrice(i.price)}</td>
                <td><input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Image for ${i.name}`} onChange={(e) => upload(i.id, e.target.files[0])} /></td>
                <td>
                  <div className="row">
                    <button className="button ghost small" onClick={() => setEditing({ item: i })}>Edit</button>
                    <button className="button danger small" onClick={() => window.confirm(`Delete ${i.name}?`) && run(() => api(`/admin/items/${i.id}`, { method: "DELETE" }), "Listing deleted")}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <ItemForm item={editing.item} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}

function Users() {
  const { user } = useAuth();
  const [data, load] = useAdminData("/admin/users");
  const run = useAction(load);
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Membership</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {data?.users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.membership}</td><td>{u.blocked ? "Blocked" : "Active"}</td>
              <td>
                {u.id !== user.id && (
                  <div className="row">
                    <button className="button ghost small" onClick={() => run(() => api(`/admin/users/${u.id}`, { method: "PATCH", body: { blocked: !u.blocked } }), u.blocked ? "User unblocked" : "User blocked")}>
                      {u.blocked ? "Unblock" : "Block"}
                    </button>
                    <button className="button danger small" onClick={() => window.confirm(`Delete ${u.email}?`) && run(() => api(`/admin/users/${u.id}`, { method: "DELETE" }), "User deleted")}>Delete</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bookings() {
  const [data, load] = useAdminData("/admin/bookings");
  const run = useAction(load);
  const act = (id, action) => run(() => api(`/admin/bookings/${id}`, { method: "PATCH", body: { action } }), `Booking ${action} done`);
  const actions = {
    showUser: true,
    render: (b) => (
      <>
        {b.status === "pending_payment" && <button className="button ghost small" onClick={() => act(b.id, "confirm")}>Confirm</button>}
        {["confirmed", "pending_payment"].includes(b.status) && <button className="button ghost small" onClick={() => act(b.id, "cancel")}>Cancel</button>}
        {["confirmed", "cancelled"].includes(b.status) && b.total > 0 && <button className="button danger small" onClick={() => window.confirm(`Refund ₹${b.total}?`) && act(b.id, "refund")}>Refund</button>}
      </>
    ),
  };
  return <BookingsTable bookings={data?.bookings || []} actions={actions} />;
}

function Content() {
  const { content, items, reload } = useItems();
  const run = useAction(reload);
  const [banners, setBanners] = useState(content.banners);
  const [featured, setFeatured] = useState(content.featured);
  const edit = (i, key, value) => setBanners(banners.map((b, n) => (n === i ? { ...b, [key]: value } : b)));

  return (
    <form className="panel form" onSubmit={(e) => { e.preventDefault(); run(() => api("/admin/content", { method: "PUT", body: { banners, featured } }), "Home page updated"); }}>
      <h2>Home banners</h2>
      {banners.map((b, i) => (
        <div className="two" key={i}>
          <label>Title<input value={b.title} onChange={(e) => edit(i, "title", e.target.value)} /></label>
          <label>Text<input value={b.text} onChange={(e) => edit(i, "text", e.target.value)} /></label>
          <button type="button" className="link" onClick={() => setBanners(banners.filter((_, n) => n !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="button ghost" disabled={banners.length >= 6} onClick={() => setBanners([...banners, { title: "", text: "" }])}>Add banner</button>
      <h2>Featured listings</h2>
      <div className="checks">
        {items.map((i) => (
          <label key={i.id} className="check">
            <input type="checkbox" checked={featured.includes(i.id)} onChange={(e) => setFeatured(e.target.checked ? [...featured, i.id] : featured.filter((x) => x !== i.id))} /> {i.name}
          </label>
        ))}
      </div>
      <button className="button">Save content</button>
    </form>
  );
}

const VIEWS = { analytics: Analytics, items: Items, users: Users, bookings: Bookings, content: Content };

export default function Admin() {
  useSeo("Admin panel");
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "analytics";
  const { loading } = useItems();
  const View = VIEWS[tab];
  return (
    <div className="container">
      <h1>Admin panel</h1>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setParams({ tab: t })}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {loading ? <div className="panel skeleton tall" /> : <View />}
    </div>
  );
}
