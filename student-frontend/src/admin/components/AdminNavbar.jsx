// import React from "react";

// function AdminNavbar() {

// return (

// <div style={{
// background:"#222",
// color:"white",
// padding:"15px"
// }}>

// <h3>Admin Panel</h3>

// </div>

// );

// }
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminNavbar.css";
import { useApp } from "../../context/AppContext";

function AdminNavbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme, notifications, unreadCount, markNotificationsRead, logoutUser } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const adminName = localStorage.getItem("email")?.split("@")[0] || "Admin";

  return (
    <nav className="admin-navbar">
      <div className="admin-navbar-container">
        
        {/* Logo Section */}
        <div className="admin-logo-section">
          <div className="admin-logo">
            <span className="logo-icon"></span>
            <div className="logo-info">
              <h2 className="logo-text">Admin Portal</h2>
              <p className="logo-subtitle">Course Management System</p>
            </div>
          </div>
        </div>

        {/* Admin Info Section */}
        <div className="admin-info-section">
          <div className="admin-welcome">
            <span className="welcome-icon"></span>
            <span className="welcome-text">Welcome, <strong>{adminName}</strong></span>
          </div>

          {/* Theme Toggle Button */}
          <button className="admin-theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* Notification Bell */}
          <div className="admin-notification-container">
            <button className="admin-bell-btn" onClick={() => setShowNotifications(!showNotifications)}>
              🔔
              {unreadCount > 0 && <span className="admin-bell-badge">{unreadCount}</span>}
            </button>
            {showNotifications && (
              <div className="admin-notification-dropdown">
                <div className="admin-dropdown-header">
                  <h4>Notifications</h4>
                  {unreadCount > 0 && (
                    <button className="admin-mark-read-btn" onClick={() => { markNotificationsRead(); setShowNotifications(false); }}>
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="admin-dropdown-body">
                  {notifications.length === 0 ? (
                    <p className="admin-no-notifications">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div key={n.notificationId} className={`admin-notification-item ${n.isRead ? "read" : "unread"}`}>
                        <p className="admin-notification-message">{n.message}</p>
                        <span className="admin-notification-time">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <button onClick={handleLogout} className="admin-logout-btn">
            <span className="logout-icon"></span>
            <span className="logout-text">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default AdminNavbar;