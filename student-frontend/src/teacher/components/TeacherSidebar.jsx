import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./TeacherSidebar.css";

function TeacherSidebar() {
  const location = useLocation();

  return (
    <div className="teacher-sidebar">
      <Link to="/teacher/dashboard"
        className={location.pathname === "/teacher/dashboard" ? "active" : ""}>
        Dashboard
      </Link>

      <Link to="/teacher/courses"
        className={location.pathname === "/teacher/courses" ? "active" : ""}>
        My Courses
      </Link>

      <Link to="/teacher/students"
        className={location.pathname === "/teacher/students" ? "active" : ""}>
        My Students
      </Link>
    </div>
  );
}

export default TeacherSidebar;