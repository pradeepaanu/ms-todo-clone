// src/pages/Signup.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";
import "./Auth.css";

export default function Signup() {
  const { signup } = useAuth();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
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
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Create a password.";
    else if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await signup(form.name.trim(), form.email, form.password);
      showSnackbar("Account created! Welcome to To Do.", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      showSnackbar(err.message || "Unable to create your account.", "error");
      setErrors({ email: err.message });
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

        <h1>Create your account</h1>
        <p className="auth-card__subtitle">It only takes a minute to get organized.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Doe"
              value={form.name}
              onChange={handleChange}
              className={errors.name ? "has-error" : ""}
            />
            {errors.name && <div className="auth-error-text">{errors.name}</div>}
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email</label>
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
            {errors.email && <div className="auth-error-text">{errors.email}</div>}
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-field__input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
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

          <div className="auth-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? "has-error" : ""}
            />
            {errors.confirmPassword && <div className="auth-error-text">{errors.confirmPassword}</div>}
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting && <span className="spinner spinner--sm" />}
            Create account
          </button>
        </form>

        <p className="auth-footer-text" style={{ marginTop: 24 }}>
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
