import React from "react";
import TeacherNavbar from "../components/TeacherNavbar";
import TeacherSidebar from "../components/TeacherSidebar";
import "./TeacherLayout.css";

function TeacherLayout({ children }) {
  return (
    <div className="teacher-container">
      <TeacherNavbar />

      <div className="teacher-body">
        <TeacherSidebar />

        <div className="teacher-content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default TeacherLayout;