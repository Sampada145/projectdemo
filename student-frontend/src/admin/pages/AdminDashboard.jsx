import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminDashboard.css";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

const COLORS = ["#6366f1", "#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"];

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/dashboard-stats");
      setStats(res.data);
    } catch (err) {
      console.error("Failed to load dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <h2 className="dashboard-title skeleton" style={{ width: "250px", height: "36px", marginBottom: "30px" }}>Dashboard Overview</h2>
        
        {/* Stats Grid Skeleton */}
        <div className="stats-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card skeleton-card">
              <div className="skeleton" style={{ width: "60%", height: "20px", margin: "0 auto 15px" }}></div>
              <div className="skeleton" style={{ width: "40%", height: "35px", margin: "0 auto" }}></div>
            </div>
          ))}
        </div>

        {/* Charts Grid Skeleton */}
        <div className="charts-grid" style={{ marginTop: "40px" }}>
          <div className="chart-card skeleton-card" style={{ height: "300px" }}>
            <div className="skeleton" style={{ width: "100%", height: "100%" }}></div>
          </div>
          <div className="chart-card skeleton-card" style={{ height: "300px" }}>
            <div className="skeleton" style={{ width: "100%", height: "100%" }}></div>
          </div>
        </div>
      </div>
    );
  }

  const { users = 0, courses = 0, orders = 0, salesTrend = [], registrationTrend = [], courseDistribution = [] } = stats || {};

  return (
    <div className="dashboard-wrapper">
      <h2 className="dashboard-title">Dashboard Overview</h2>

      <div className="stats-grid">
        <div className="card gradient-card blue">
          <div className="card-icon">👥</div>
          <div className="card-info">
            <h3>Total Users</h3>
            <p className="card-number">{users}</p>
          </div>
        </div>

        <div className="card gradient-card emerald">
          <div className="card-icon">📚</div>
          <div className="card-info">
            <h3>Total Courses</h3>
            <p className="card-number">{courses}</p>
          </div>
        </div>

        <div className="card gradient-card violet">
          <div className="card-icon">🛒</div>
          <div className="card-info">
            <h3>Total Orders</h3>
            <p className="card-number">{orders}</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Sales Trend Chart */}
        <div className="chart-card">
          <h3>Monthly Sales Revenue</h3>
          <div className="chart-container">
            {salesTrend.length === 0 ? (
              <div className="no-data">No sales data available</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                  <Legend />
                  <Line type="monotone" dataKey="sales" name="Revenue ($)" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Registrations Chart */}
        <div className="chart-card">
          <h3>Student Registrations</h3>
          <div className="chart-container">
            {registrationTrend.length === 0 ? (
              <div className="no-data">No registration data available</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={registrationTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                  <Legend />
                  <Bar dataKey="registrations" name="New Students" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Course Distribution Pie Chart */}
        <div className="chart-card full-width">
          <h3>Course Enrollment Distribution</h3>
          <div className="chart-content">
            <div className="chart-container pie-container">
              {courseDistribution.length === 0 ? (
                <div className="no-data">No enrollment data available</div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={courseDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="students"
                    >
                      {courseDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", color: "var(--text-primary)" }} />
                    <Legend verticalAlign="middle" align="right" layout="vertical" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;