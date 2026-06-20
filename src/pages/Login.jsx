// src/pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const next = {};
    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Enter your password.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      showSnackbar("Welcome back! Signed in successfully.", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      showSnackbar(err.message || "Unable to sign in.", "error");
      setErrors({ password: err.message || "Incorrect email or password." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand__logo">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="auth-brand__name">To Do</span>
        </div>

        <h1>Sign in</h1>
        <p className="auth-card__subtitle">Pick up your tasks right where you left them.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <div className="auth-field__input-wrap">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="someone@example.com"
                value={form.email}
                onChange={handleChange}
                className={errors.email ? "has-error" : ""}
              />
            </div>
            {errors.email && <div className="auth-error-text">{errors.email}</div>}
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-field__input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
                className={errors.password ? "has-error" : ""}
              />
              <button
                type="button"
                className="auth-field__toggle"
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <div className="auth-error-text">{errors.password}</div>}
          </div>

          <div className="auth-row-between">
            <label className="auth-checkbox-row">
              <input type="checkbox" /> Keep me signed in
            </label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting && <span className="spinner spinner--sm" />}
            Sign in
          </button>
        </form>

        <div className="auth-divider">New to To Do</div>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
