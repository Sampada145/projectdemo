import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";
import { useApp } from "../../context/AppContext";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ✅ URL se search query sync karo
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get("search") || "";
    setSearchQuery(search);
  }, [location.search]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate(`/user/courses?search=${searchQuery}`);
    } else {
      navigate("/user/courses");
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const { theme, toggleTheme, notifications, unreadCount, markNotificationsRead, logoutUser } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="logo-section">
          <div className="company-logo">
            <svg className="logo-svg" viewBox="0 0 100 100" fill="none">
              <rect width="100" height="100" rx="20" fill="url(#gradient)" />
              <path d="M30 50 L50 30 L70 50 L50 70 Z" fill="white" opacity="0.9" />
              <circle cx="50" cy="50" r="15" fill="url(#gradient)" />
              <circle cx="50" cy="50" r="8" fill="white" />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>

            <div className="company-info">
              <h2 className="company-name">LMS</h2>
              <p className="company-tag">Learning Platform</p>
            </div>
          </div>
        </div>

        <form className="search-section" onSubmit={handleSearch}>
          <div className="search-container">
            <span className="search-icon">🔍</span>

            <input
              type="text"
              className="search-input"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            {searchQuery && (
              <button
                type="button"
                className="clear-search"
                onClick={() => {
                  setSearchQuery("");
                  navigate("/user/courses");
                }}
              >
                ✕
              </button>
            )}

            <button type="submit" className="search-btn">
              Search
            </button>
          </div>
        </form>

        <div className="user-section">
          <div className="time-container">
            <div className="time">
              <span className="clock-icon">🕐</span>
              <span className="time-text">{formatTime(currentTime)}</span>
            </div>
            <div className="date">{formatDate(currentTime)}</div>
          </div>

          <div className="user-actions">
            {/* Theme Toggle Button */}
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            {/* Notification Bell */}
            <div className="notification-bell-container">
              <button className="bell-btn" onClick={() => setShowNotifications(!showNotifications)}>
                🔔
                {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
              </button>
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="dropdown-header">
                    <h4>Notifications</h4>
                    {unreadCount > 0 && (
                      <button className="mark-read-btn" onClick={() => { markNotificationsRead(); setShowNotifications(false); }}>
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="dropdown-body">
                    {notifications.length === 0 ? (
                      <p className="no-notifications">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div key={n.notificationId} className={`notification-item ${n.isRead ? "read" : "unread"}`}>
                          <p className="notification-message">{n.message}</p>
                          <span className="notification-time">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              className="user-profile"
              onClick={() => navigate("/user/profile")}
            >
              <span className="user-name">Student</span>
            </button>

            <button onClick={handleLogout} className="logout-btn">
              <span className="logout-text">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;