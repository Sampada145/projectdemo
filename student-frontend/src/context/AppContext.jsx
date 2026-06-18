import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppContextProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [email, setEmail] = useState(localStorage.getItem("email"));
  const [token, setToken] = useState(localStorage.getItem("token"));

  const loginUser = (userToken, userEmail, role) => {
    localStorage.setItem("token", userToken);
    localStorage.setItem("email", userEmail);
    localStorage.setItem("role", role);
    setToken(userToken);
    setEmail(userEmail);
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
    setToken(null);
    setEmail(null);
    setNotifications([]);
  };

  // Theme Management
  useEffect(() => {
    if (theme === "dark") {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Toast System
  const addToast = (message, type = "info") => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Notification Fetching
  const fetchNotifications = async () => {
    if (!email || !token) return;
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const markNotificationsRead = async () => {
    if (!email || !token) return;
    try {
      await API.post("/notifications/mark-read");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark notifications read:", err);
    }
  };

  // Real-time SSE Connection
  useEffect(() => {
    if (!email || !token) {
      setNotifications([]);
      return;
    }

    // Load initial notifications
    fetchNotifications();

    const baseApiUrl = process.env.REACT_APP_API_URL || "http://localhost:8080/api";
    const sseUrl = `${baseApiUrl}/notifications/subscribe?email=${encodeURIComponent(email)}`;
    const eventSource = new EventSource(sseUrl);

    eventSource.addEventListener("notification", (event) => {
      try {
        const newNotif = JSON.parse(event.data);
        setNotifications((prev) => [newNotif, ...prev]);
        addToast(newNotif.message, "success");
      } catch (e) {
        console.error("Error parsing new notification:", e);
      }
    });

    eventSource.addEventListener("INIT", (event) => {
      console.log("SSE Connection:", event.data);
    });

    eventSource.onerror = (err) => {
      console.warn("SSE connection error, letting native reconnect handle it:", err);
    };

    return () => {
      eventSource.close();
    };
  }, [email, token]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        notifications,
        unreadCount,
        fetchNotifications,
        markNotificationsRead,
        toasts,
        addToast,
        removeToast,
        loginUser,
        logoutUser,
        email,
        token,
      }}
    >
      {children}
      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span className="toast-icon">
              {toast.type === "success" ? "🔔" : toast.type === "error" ? "❌" : "ℹ️"}
            </span>
            <span className="toast-message">{toast.message}</span>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};
