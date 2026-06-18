import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./TeacherAttendance.css";

// ── Toast Hook ──
function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, hiding: false }]);
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, hiding: true } : t))
      );
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, hiding: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  };

  const ToastContainer = () => (
    <div className="ta-toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`ta-toast ${toast.type} ${toast.hiding ? "hide" : ""}`}
        >
          <span className="ta-toast-icon">
            {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}
          </span>
          <span className="ta-toast-message">{toast.message}</span>
          <button className="ta-toast-close" onClick={() => removeToast(toast.id)}>
            ✕
          </button>
          <div className="ta-toast-progress" />
        </div>
      ))}
    </div>
  );

  return { showToast, ToastContainer };
}

function TeacherAttendance() {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const { showToast, ToastContainer } = useToast();

  const [students, setStudents] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("take"); // "take" or "history"
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Filters
  const [filterDate, setFilterDate] = useState("");
  const [filterName, setFilterName] = useState("");

  useEffect(() => {
    loadStudents();
  }, [batchId]);

  useEffect(() => {
    if (activeTab === "history") {
      loadHistory();
    }
  }, [activeTab, batchId]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const res = await API.get("/teacher/my-students");
      // Filter students who are in this batch
      const filtered = (res.data || []).filter(s => s.batchId === Number(batchId));
      setStudents(filtered);
      
      // Initialize attendance records (default to PRESENT)
      const initial = filtered.map(s => ({
        studentId: s.studentId,
        studentName: s.studentName,
        email: s.email,
        status: "PRESENT"
      }));
      setAttendanceList(initial);
    } catch (error) {
      console.error(error);
      showToast("Failed to load students.", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await API.get(`/teacher/batch/${batchId}/attendance`);
      setHistory(res.data || []);
    } catch (error) {
      console.error(error);
      showToast("Failed to load attendance history.", "error");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceList(prev =>
      prev.map(item => item.studentId === studentId ? { ...item, status } : item)
    );
  };

  const handleSubmitAttendance = async (e) => {
    e.preventDefault();
    if (attendanceList.length === 0) {
      showToast("No students to log attendance for.", "warning");
      return;
    }

    setSaving(true);
    
    const payload = {
      date: selectedDate,
      attendances: attendanceList.map(a => ({
        studentId: a.studentId,
        status: a.status
      }))
    };

    try {
      await API.post(`/teacher/batch/${batchId}/attendance`, payload);
      showToast("Attendance saved successfully!");
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || "Failed to log attendance.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Filter history list
  const filteredHistory = history.filter(h => {
    const matchesDate = filterDate ? h.date === filterDate : true;
    const matchesName = filterName ? h.studentName.toLowerCase().includes(filterName.toLowerCase()) : true;
    return matchesDate && matchesName;
  });

  return (
    <div className="ta-page">
      <ToastContainer />

      <div className="ta-header-row">
        <button className="ta-back-btn" onClick={() => navigate("/teacher/students")}>
          ← Back to Students
        </button>
        <h2 className="ta-title">LMS Batch Attendance</h2>
      </div>

      <div className="ta-tabs">
        <button
          className={`ta-tab-btn ${activeTab === "take" ? "active" : ""}`}
          onClick={() => setActiveTab("take")}
        >
          📝 Take Attendance
        </button>
        <button
          className={`ta-tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          📊 Attendance History
        </button>
      </div>

      {activeTab === "take" ? (
        <div className="ta-card">
          <div className="ta-card-header">
            <h3>Record Attendance</h3>
            <div className="ta-date-picker">
              <label>Select Class Date: </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>

          {loading ? (
            <div className="ta-loading">Loading batch students...</div>
          ) : students.length === 0 ? (
            <div className="ta-empty">No students enrolled in this batch.</div>
          ) : (
            <form onSubmit={handleSubmitAttendance} className="ta-form">
              <div className="ta-table-wrapper">
                <table className="ta-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th style={{ textAlign: "center" }}>Mark Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.map((att, index) => (
                      <tr key={att.studentId}>
                        <td>{index + 1}</td>
                        <td className="ta-name">{att.studentName}</td>
                        <td className="ta-email">{att.email}</td>
                        <td>
                          <div className="ta-status-toggles">
                            <button
                              type="button"
                              className={`ta-toggle-btn present ${att.status === "PRESENT" ? "active" : ""}`}
                              onClick={() => handleStatusChange(att.studentId, "PRESENT")}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              className={`ta-toggle-btn absent ${att.status === "ABSENT" ? "active" : ""}`}
                              onClick={() => handleStatusChange(att.studentId, "ABSENT")}
                            >
                              Absent
                            </button>
                            <button
                              type="button"
                              className={`ta-toggle-btn excused ${att.status === "EXCUSED" ? "active" : ""}`}
                              onClick={() => handleStatusChange(att.studentId, "EXCUSED")}
                            >
                              Excused
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ta-actions">
                <button type="submit" className="ta-submit-btn" disabled={saving}>
                  {saving ? "Saving Attendance..." : "Save Attendance"}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="ta-card">
          <div className="ta-card-header ta-history-filters">
            <h3>Attendance Log History</h3>
            <div className="ta-filters-row">
              <div className="ta-filter-group">
                <label>Filter Date: </label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>
              <div className="ta-filter-group">
                <label>Search Student: </label>
                <input
                  type="text"
                  placeholder="Student name..."
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                />
              </div>
              {(filterDate || filterName) && (
                <button
                  className="ta-clear-filters"
                  onClick={() => {
                    setFilterDate("");
                    setFilterName("");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {historyLoading ? (
            <div className="ta-loading">Loading attendance logs...</div>
          ) : filteredHistory.length === 0 ? (
            <div className="ta-empty">No logged attendance records found matching filters.</div>
          ) : (
            <div className="ta-table-wrapper">
              <table className="ta-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th style={{ textAlign: "center" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((h, index) => (
                    <tr key={h.attendanceId || index}>
                      <td>{index + 1}</td>
                      <td className="ta-date">{h.date}</td>
                      <td className="ta-name">{h.studentName}</td>
                      <td className="ta-email">{h.email}</td>
                      <td style={{ textAlign: "center" }}>
                        <span className={`ta-status-badge ${h.status.toLowerCase()}`}>
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TeacherAttendance;
