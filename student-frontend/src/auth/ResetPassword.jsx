import React, { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./ResetPassword.css";

// ── Toast utility ──
let _toastContainer = null;
function getToastContainer() {
  if (!_toastContainer || !document.body.contains(_toastContainer)) {
    _toastContainer = document.createElement("div");
    _toastContainer.id = "reset-toast-container";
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

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const errs = {};
    if (!password) {
      errs.password = "Password is required";
    } else if (password.length < 6) {
      errs.password = "Password must be at least 6 characters long";
    }

    if (!confirmPassword) {
      errs.confirmPassword = "Confirm password is required";
    } else if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!token) {
      showToast("error", "Invalid Request", "Password reset token is missing from the URL.");
      return;
    }

    setLoading(true);

    try {
      await API.post("/auth/reset-password", { token, password });
      showToast("success", "Password Updated", "Your password has been changed successfully.");
      setSubmitted(true);
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      console.error(err);
      if (err.response?.data?.message) {
        showToast("error", "Reset Failed", err.response.data.message);
      } else {
        showToast("error", "Error", "Something went wrong. The link may have expired.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-container">
        
        {/* Left Side */}
        <div className="reset-left">
          <div className="illustration">
            <div className="illustration-icon"></div>
            <h2>New Credentials</h2>
            <p>Ensure your account stays secure by setting a strong password.</p>
          </div>
        </div>

        {/* Right Side */}
        <div className="reset-right">
          <div className="reset-form-container">
            <div className="form-header">
              <h1>Reset Password</h1>
              <p>Type in your new secure password below to update your login credentials.</p>
            </div>

            {!token && (
              <div className="token-error">
                <span className="warning-badge">⚠</span>
                <h3>Invalid Reset Link</h3>
                <p>The URL is missing a valid reset token. Please request a new recovery link.</p>
                <Link to="/forgot-password" className="request-link-btn">Request Recovery</Link>
              </div>
            )}

            {token && (
              submitted ? (
                <div className="success-state">
                  <div className="success-icon">✔</div>
                  <h3>Password Changed</h3>
                  <p>Redirecting you back to the login screen in a few seconds...</p>
                  <Link to="/login" className="back-login-btn">Sign In Now</Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="reset-form">
                  <div className="form-group">
                    <label>New Password <span className="required">*</span></label>
                    <div className="input-wrapper">
                      <span className="input-icon"></span>
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password) setErrors({ ...errors, password: "" });
                        }}
                        className={errors.password ? "error" : ""}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? "👁" : "👁‍🗨"}
                      </button>
                    </div>
                    {errors.password && <span className="error-message">{errors.password}</span>}
                  </div>

                  <div className="form-group">
                    <label>Confirm Password <span className="required">*</span></label>
                    <div className="input-wrapper">
                      <span className="input-icon"></span>
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: "" });
                        }}
                        className={errors.confirmPassword ? "error" : ""}
                        disabled={loading}
                      />
                    </div>
                    {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                  </div>

                  <button type="submit" className="reset-btn" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        Updating Password...
                      </>
                    ) : (
                      "Update Password"
                    )}
                  </button>

                  <div className="back-link">
                    Remember password? <Link to="/login">Sign In</Link>
                  </div>
                </form>
              )
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;
