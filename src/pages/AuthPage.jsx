import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks";
import { Field } from "../components/ui";
import { validate, required, email, minLen, passwordStrength } from "../utils/validators";

export default function AuthPage({ mode }) {
  const signupMode = mode === "signup";
  useDocumentTitle(signupMode ? "Sign up" : "Log in");
  const { isAuthed, login, signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [show, setShow] = useState(false);

  if (isAuthed) return <Navigate to={from} replace />;

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: "" })); setFormError(""); };
  const strength = passwordStrength(form.password);

  const submit = (e) => {
    e.preventDefault();
    const rules = { email, password: minLen(6, "Password") };
    if (signupMode) {
      rules.name = required("Name");
      rules.confirm = (v, all) => (v === all.password ? "" : "Passwords don't match.");
    } else rules.password = required("Password");
    const errs = validate(form, rules);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const res = signupMode ? signup(form) : login(form);
    if (!res.ok) return setFormError(res.error);
    toast.success(signupMode ? `Welcome to Memento, ${res.user.name}! 🎉` : `Welcome back, ${res.user.name}!`);
    navigate(from, { replace: true });
  };

  const quickLogin = () => {
    let res = login({ email: "demo@memento.app", password: "demo123" });
    if (!res.ok) res = signup({ name: "Alex Morgan", email: "demo@memento.app", password: "demo123" });
    if (res.ok) { toast.success("Logged in successfully"); navigate(from, { replace: true }); }
  };

  return (
    <div className="auth-page">
      <div className="auth-art" aria-hidden="true">
        <div className="auth-art-inner">
          <h2>Every great night starts with a plan.</h2>
          <p>Save favorites, book in seconds, and keep every ticket in one place.</p>
          <div className="auth-emojis">🍽️ 🎬 🎭 📚 💃</div>
        </div>
      </div>

      <div className="auth-card">
        <p className="eyebrow">{signupMode ? "JOIN MEMENTO" : "WELCOME BACK"}</p>
        <h1>{signupMode ? "Create your account" : "Log in"}</h1>
        {location.state?.from && <p className="notice">Please log in to continue.</p>}

        <form onSubmit={submit} noValidate className="form-stack">
          {signupMode && <Field label="Full name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" placeholder="Your name" />}
          <Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" placeholder="you@example.com" />
          <Field label="Password" type={show ? "text" : "password"} value={form.password} onChange={set("password")} error={errors.password} autoComplete={signupMode ? "new-password" : "current-password"} placeholder="Minimum 6 characters" />
          {signupMode && form.password && (
            <div className="strength" aria-live="polite">
              <div className={`strength-bar s${strength.score}`}><i /><i /><i /><i /></div>
              <small>{strength.label}</small>
            </div>
          )}
          {signupMode && <Field label="Confirm password" type={show ? "text" : "password"} value={form.confirm} onChange={set("confirm")} error={errors.confirm} autoComplete="new-password" />}
          <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>

          {formError && <div className="form-error" role="alert">{formError}</div>}
          <button className="btn btn-primary btn-lg btn-block">{signupMode ? "Sign up" : "Log in"}</button>
        </form>

        <button className="btn btn-ghost btn-block" onClick={quickLogin}>⚡ Quick 1-click login</button>

        <p className="auth-switch">
          {signupMode ? "Already have an account?" : "New to Memento?"}{" "}
          <Link to={signupMode ? "/login" : "/signup"} state={location.state}>{signupMode ? "Log in" : "Create an account"}</Link>
        </p>
      </div>
    </div>
  );
}
