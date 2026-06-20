// src/pages/ForgotPassword.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { findUserByEmail } from "../db/indexedDB";
import { useSnackbar } from "../context/SnackbarContext";
import "./Auth.css";

export default function ForgotPassword() {
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      // We don't reveal whether the account exists — same UX as production apps.
      await findUserByEmail(email);
      setSent(true);
      showSnackbar("If that account exists, reset instructions were sent.", "info");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <span className="auth-back-link" onClick={() => navigate("/")}>
          ← Back to sign in
        </span>

        <h1>Reset your password</h1>
        <p className="auth-card__subtitle">
          Enter the email address linked to your account and we'll send you reset instructions.
        </p>

        {sent ? (
          <div className="auth-success-box">
            Check your inbox — if an account exists for <strong>{email}</strong>, you'll receive a
            link to reset your password shortly.
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="someone@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className={error ? "has-error" : ""}
              />
              {error && <div className="auth-error-text">{error}</div>}
            </div>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting && <span className="spinner spinner--sm" />}
              Send reset link
            </button>
          </form>
        )}

        <p className="auth-footer-text" style={{ marginTop: 24 }}>
          Remembered it? <Link to="/">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
