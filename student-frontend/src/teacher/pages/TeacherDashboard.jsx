import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./TeacherDashboard.css";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts";

const COLORS = ["#6366f1", "#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"];

function TeacherDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await API.get("/teacher/dashboard-stats");
      setStats(res.data);
    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <h2 className="dashboard-title skeleton" style={{ width: "250px", height: "36px", marginBottom: "30px" }}>Teacher Dashboard</h2>
        
        {/* Stats Grid Skeleton */}
        <div className="stats-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card skeleton-card">
              <div className="skeleton" style={{ width: "60%", height: "20px", margin: "0 auto 15px" }}></div>
              <div className="skeleton" style={{ width: "40%", height: "35px", margin: "0 auto" }}></div>
            </div>
          ))}
        </div>

        {/* Chart Skeleton */}
        <div className="chart-card skeleton-card" style={{ height: "350px", marginTop: "40px" }}>
          <div className="skeleton" style={{ width: "100%", height: "100%" }}></div>
        </div>
      </div>
    );
  }

  const { courses = 0, students = 0, rating = 0.0, courseStudents = [] } = stats || {};

  return (
    <div className="teacher-dashboard">
      <h2 className="dashboard-title">Teacher Dashboard</h2>

      <div className="stats-grid">
        <div className="card gradient-card blue">
          <div className="card-icon">📚</div>
          <div className="card-info">
            <h3>My Courses</h3>
            <p className="card-number">{courses}</p>
          </div>
        </div>

        <div className="card gradient-card emerald">
          <div className="card-icon">👥</div>
          <div className="card-info">
            <h3>My Students</h3>
            <p className="card-number">{students}</p>
          </div>
        </div>

        <div className="card gradient-card violet">
          <div className="card-icon">⭐</div>
          <div className="card-info">
            <h3>Average Rating</h3>
            <p className="card-number">{rating} / 5.0</p>
          </div>
        </div>
      </div>

      {/* Course Students Distribution Chart */}
      <div className="chart-card">
        <h3>Course Enrollment Distribution</h3>
        <div className="chart-container">
          {courseStudents.length === 0 ? (
            <div className="no-data">No enrollment data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courseStudents}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                <Legend />
                <Bar dataKey="students" name="Enrolled Students" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {courseStudents.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

export default TeacherDashboard;