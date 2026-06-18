
// import React, { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import API from "../services/api";
// import "./Login.css";

// function Login() {
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);
//   const [errors, setErrors] = useState({});

//   const [data, setData] = useState({
//     email: "",
//     password: ""
//   });

//   const change = (e) => {
//     setData({ ...data, [e.target.name]: e.target.value });
//     if (errors[e.target.name]) {
//       setErrors({ ...errors, [e.target.name]: "" });
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (!data.email.trim()) {
//       newErrors.email = "Email is required";
//     } else if (!/\S+@\S+\.\S+/.test(data.email)) {
//       newErrors.email = "Please enter a valid email address";
//     }

//     if (!data.password) {
//       newErrors.password = "Password is required";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const login = async (e) => {
//     e.preventDefault();

//     if (!validateForm()) return;

//     setLoading(true);

//     try {
//       const res = await API.post("/auth/login", data);

//       const token = res.data.token;
//       const role = res.data.role?.toUpperCase(); // ✅ important fix

//       if (!token) {
//         alert("Login failed ❌ No token");
//         return;
//       }

//       // ✅ Save token
//       localStorage.setItem("token", token);

//       // ✅ Decode email (optional)
//       let email = "";
//       try {
//         const payload = JSON.parse(atob(token.split(".")[1]));
//         email = payload.sub;
//       } catch (e) {
//         console.log("Token decode failed");
//       }

//       localStorage.setItem("email", email);
//       localStorage.setItem("role", role);

//       // ✅ Remember me
//       if (rememberMe) {
//         localStorage.setItem("rememberedEmail", data.email);
//       } else {
//         localStorage.removeItem("rememberedEmail");
//       }

//       // ✅ Redirect
//      if (role === "ADMIN") {
//   navigate("/admin/dashboard");
// } else if (role === "STUDENT") {
//   navigate("/user/dashboard");
// } else if (role === "TEACHER") {
//   navigate("/teacher/dashboard");
// } else {
//   alert("Unknown role ❌");
// }

//     } catch (err) {
//       console.log(err);
//       if (err.response?.data?.message) {
//         alert(err.response.data.message);
//       } else {
//         alert("Invalid Login ❌ Please check your credentials");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   React.useEffect(() => {
//     const rememberedEmail = localStorage.getItem("rememberedEmail");
//     if (rememberedEmail) {
//       setData(prev => ({ ...prev, email: rememberedEmail }));
//       setRememberMe(true);
//     }
//   }, []);

//   return (
//     <div className="login-page">
//       <div className="login-container">

//         {/* Left Side */}
//         <div className="login-left">
//           <div className="illustration">
//             <div className="illustration-icon"></div>
//             <h2>Welcome Back!</h2>
//             <p>Login to access your dashboard and continue learning</p>
//             <div className="features">
//               <div className="feature"><span>✓</span><span>Access your courses</span></div>
//               <div className="feature"><span>✓</span><span>Track your progress</span></div>
//               <div className="feature"><span>✓</span><span>Get certificates</span></div>
//               <div className="feature"><span>✓</span><span>24/7 support</span></div>
//             </div>
//           </div>
//         </div>

//         {/* Right Side */}
//         <div className="login-right">
//           <div className="login-form-container">

//             <div className="form-header">
//               <h1>Sign In</h1>
//               <p>Enter your credentials to access your account</p>
//             </div>

//             <form onSubmit={login} className="login-form">

//               <div className="form-group">
//                 <label>Email Address <span className="required">*</span></label>
//                 <div className="input-wrapper">
//                   <span className="input-icon"></span>
//                   <input
//                     type="email"
//                     name="email"
//                     placeholder="Enter your email"
//                     value={data.email}
//                     onChange={change}
//                     className={errors.email ? "error" : ""}
//                   />
//                 </div>
//                 {errors.email && <span className="error-message">{errors.email}</span>}
//               </div>

//               <div className="form-group">
//                 <label>Password <span className="required">*</span></label>
//                 <div className="input-wrapper">
//                   <span className="input-icon"></span>
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     name="password"
//                     placeholder="Enter your password"
//                     value={data.password}
//                     onChange={change}
//                     className={errors.password ? "error" : ""}
//                   />
//                   <button
//                     type="button"
//                     className="password-toggle"
//                     onClick={() => setShowPassword(!showPassword)}
//                   >
//                     {showPassword ? "" : ""}
//                   </button>
//                 </div>
//                 {errors.password && <span className="error-message">{errors.password}</span>}
//               </div>

//               <div className="form-options">
//                 <label className="checkbox-label">
//                   <input
//                     type="checkbox"
//                     checked={rememberMe}
//                     onChange={(e) => setRememberMe(e.target.checked)}
//                   />
//                   <span>Remember me</span>
//                 </label>
//                 <Link to="/forgot-password" className="forgot-link">
//                   Forgot Password?
//                 </Link>
//               </div>

//               <button type="submit" className="login-btn" disabled={loading}>
//                 {loading ? (
//                   <>
//                     <span className="spinner"></span>
//                     Signing In...
//                   </>
//                 ) : (
//                   "Sign In"
//                 )}
//               </button>

//               <div className="register-link">
//                 Don't have an account? <Link to="/register">Create Account</Link>
//               </div>

//             </form>
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }

// export default Login;



import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import "./Login.css";
import { useApp } from "../context/AppContext";

// ── Toast utility (inline — no separate file needed) ──────────
let _toastContainer = null;

function getToastContainer() {
  if (!_toastContainer || !document.body.contains(_toastContainer)) {
    _toastContainer = document.createElement("div");
    _toastContainer.id = "login-toast-container";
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
// ─────────────────────────────────────────────────────────────

function Login() {
  const navigate = useNavigate();
  const { loginUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});

  const [data, setData] = useState({
    email: "",
    password: ""
  });

  const change = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!data.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!data.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const login = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await API.post("/auth/login", data);

      const token = res.data.token;
      const role = res.data.role?.toUpperCase();

      if (!token) {
        showToast("error", "Login Failed", "No token received. Try again.");
        return;
      }

      let email = "";
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        email = payload.sub;
      } catch (e) {
        console.log("Token decode failed");
      }

      loginUser(token, email, role);

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", data.email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      if (role === "ADMIN") {
        showToast("success", "Welcome Admin!", "Redirecting to dashboard...");
        setTimeout(() => navigate("/admin/dashboard"), 1000);
      } else if (role === "STUDENT") {
        showToast("success", "Welcome Back!", "Redirecting to your dashboard...");
        setTimeout(() => navigate("/user/dashboard"), 1000);
      } else if (role === "TEACHER") {
        showToast("success", "Welcome Teacher!", "Redirecting to dashboard...");
        setTimeout(() => navigate("/teacher/dashboard"), 1000);
      } else {
        showToast("warning", "Unknown Role", "Your account role is not recognized.");
      }

    } catch (err) {
      console.log(err);
      if (err.response?.data?.message) {
        showToast("error", "Login Failed", err.response.data.message);
      } else {
        showToast("error", "Invalid Credentials", "Please check your email and password.");
      }
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setData(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Side */}
        <div className="login-left">
          <div className="illustration">
            <div className="illustration-icon"></div>
            <h2>Welcome Back!</h2>
            <p>Login to access your dashboard and continue learning</p>
            {/* <div className="features">
              <div className="feature"><span>✓</span><span>Access your courses</span></div>
              <div className="feature"><span>✓</span><span>Track your progress</span></div>
              <div className="feature"><span>✓</span><span>Get certificates</span></div>
              <div className="feature"><span>✓</span><span>24/7 support</span></div>
            </div> */}
          </div>
        </div>

        {/* Right Side */}
        <div className="login-right">
          <div className="login-form-container">

            <div className="form-header">
              <h1>Sign In</h1>
              <p>Enter your credentials to access your account</p>
            </div>

            <form onSubmit={login} className="login-form">

              <div className="form-group">
                <label>Email Address <span className="required">*</span></label>
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={data.email}
                    onChange={change}
                    className={errors.email ? "error" : ""}
                  />
                </div>
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Password <span className="required">*</span></label>
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={data.password}
                    onChange={change}
                    className={errors.password ? "error" : ""}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "" : ""}
                  </button>
                </div>
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <div className="register-link">
                Don't have an account? <Link to="/register">Create Account</Link>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;