import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./TeacherNavbar.css";
import { useApp } from "../../context/AppContext";

function TeacherNavbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme, notifications, unreadCount, markNotificationsRead, logoutUser } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const teacherName =
    localStorage.getItem("email")?.split("@")[0] || "Teacher";

  return (
    <nav className="teacher-navbar">
      <div className="teacher-navbar-container">

        <div className="teacher-logo">
          <h2>Teacher Portal</h2>
          <p>Learning Management System</p>
        </div>

        <div className="teacher-actions">
          <span>Welcome, <strong>{teacherName}</strong></span>

          {/* Theme Toggle Button */}
          <button className="teacher-theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* Notification Bell */}
          <div className="teacher-notification-container">
            <button className="teacher-bell-btn" onClick={() => setShowNotifications(!showNotifications)}>
              🔔
              {unreadCount > 0 && <span className="teacher-bell-badge">{unreadCount}</span>}
            </button>
            {showNotifications && (
              <div className="teacher-notification-dropdown">
                <div className="teacher-dropdown-header">
                  <h4>Notifications</h4>
                  {unreadCount > 0 && (
                    <button className="teacher-mark-read-btn" onClick={() => { markNotificationsRead(); setShowNotifications(false); }}>
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="teacher-dropdown-body">
                  {notifications.length === 0 ? (
                    <p className="teacher-no-notifications">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div key={n.notificationId} className={`teacher-notification-item ${n.isRead ? "read" : "unread"}`}>
                        <p className="teacher-notification-message">{n.message}</p>
                        <span className="teacher-notification-time">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button onClick={handleLogout}>Logout</button>
        </div>

      </div>
    </nav>
  );
}

export default TeacherNavbar;