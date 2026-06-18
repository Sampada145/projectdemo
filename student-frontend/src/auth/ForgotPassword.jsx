import React, { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./ForgotPassword.css";

// ── Toast utility ──
let _toastContainer = null;
function getToastContainer() {
  if (!_toastContainer || !document.body.contains(_toastContainer)) {
    _toastContainer = document.createElement("div");
    _toastContainer.id = "forgot-toast-container";
    document.body.appendChild(_toastContainer);
  }
  return _toastContainer;
}

function dismissToast(el) {
  clearTimeout(el._t);
  el.classList.add("lg-toast-removing");
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

function showToast(type = "info", title = "", message = "") {
  const DURATION = 4000;
  const ICONS = { success: "✔", error: "✕", warning: "⚠", info: "ℹ" };

  const container = getToastContainer();
  const el = document.createElement("div");
  el.className = `lg-toast lg-toast-${type}`;
  el.innerHTML = `
    <span class="lg-toast-icon">${ICONS[type]}</span>
    <div class="lg-toast-body">
      <div class="lg-toast-title">${title}</div>
      ${message ? `<div class="lg-toast-msg">${message}</div>` : ""}
    </div>
    <button class="lg-toast-close" aria-label="Dismiss">✕</button>
  `;

  const bar = document.createElement("div");
  bar.className = "lg-toast-bar";
  bar.style.animationDuration = DURATION + "ms";
  el.appendChild(bar);

  el.querySelector(".lg-toast-close").addEventListener("click", () => dismissToast(el));
  container.appendChild(el);
  el._t = setTimeout(() => dismissToast(el), DURATION);
}

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      await API.post(`/auth/forgot-password?email=${encodeURIComponent(email)}`);
      showToast("success", "Reset Link Sent", "Please check your email inbox.");
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      if (err.response?.data?.message) {
        showToast("error", "Error Occurred", err.response.data.message);
      } else {
        showToast("error", "Failed to Send", "We couldn't process the request. Try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">
        
        {/* Left Side */}
        <div className="forgot-left">
          <div className="illustration">
            <div className="illustration-icon"></div>
            <h2>Password Recovery</h2>
            <p>Get back to learning in just a few simple steps.</p>
          </div>
        </div>

        {/* Right Side */}
        <div className="forgot-right">
          <div className="forgot-form-container">
            <div className="form-header">
              <h1>Forgot Password</h1>
              <p>Enter your registered email below, and we'll send you a password reset link.</p>
            </div>

            {submitted ? (
              <div className="success-state">
                <div className="success-icon">✔</div>
                <h3>Check Your Email</h3>
                <p>We've sent recovery instructions to <strong>{email}</strong>.</p>
                <Link to="/login" className="back-login-btn">Back to Login</Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="forgot-form">
                <div className="form-group">
                  <label>Email Address <span className="required">*</span></label>
                  <div className="input-wrapper">
                    <span className="input-icon"></span>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className={error ? "error" : ""}
                      disabled={loading}
                    />
                  </div>
                  {error && <span className="error-message">{error}</span>}
                </div>

                <button type="submit" className="forgot-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Sending Link...
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>

                <div className="back-link">
                  Remember password? <Link to="/login">Sign In</Link>
                </div>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
