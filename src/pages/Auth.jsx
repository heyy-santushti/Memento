import React, { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/auth";
import { useToast } from "../context/ui";
import { useSeo } from "../hooks";

export default function Auth() {
  const { user, signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", referral: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  useSeo(signup ? "Sign up" : "Log in");

  if (user && !busy) return <Navigate to={from} replace />;

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api(`/auth/${mode}`, { method: "POST", body: form });
      signIn(data);
      toast(`Welcome, ${data.user.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="container auth">
      <form className="panel form" onSubmit={submit} noValidate>
        <p className="eyebrow">{signup ? "JOIN MEMENTO" : "WELCOME BACK"}</p>
        <h1>{signup ? "Create an account" : "Log in"}</h1>
        {signup && <label>Name<input {...bind("name")} autoComplete="name" /></label>}
        <label>Email<input type="email" {...bind("email")} autoComplete="email" /></label>
        <label>Password<input type="password" {...bind("password")} placeholder="Minimum 6 characters" autoComplete={signup ? "new-password" : "current-password"} /></label>
        {signup && <label>Referral code (optional)<input {...bind("referral")} /></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button" disabled={busy}>{signup ? "Sign Up" : "Log In"}</button>
        <p>
          {signup ? "Already have an account?" : "Don't have an account?"}{" "}
          <button type="button" className="link" onClick={() => { setMode(signup ? "login" : "signup"); setError(""); }}>
            {signup ? "Log in instead" : "Sign up"}
          </button>
        </p>
      </form>
    </div>
  );
}
