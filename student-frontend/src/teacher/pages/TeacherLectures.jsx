import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./TeacherLectures.css";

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
    <div className="tl-toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`tl-toast ${toast.type} ${toast.hiding ? "hide" : ""}`}
        >
          <span className="tl-toast-icon">
            {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}
          </span>
          <span className="tl-toast-message">{toast.message}</span>
          <button className="tl-toast-close" onClick={() => removeToast(toast.id)}>
            ✕
          </button>
          <div className="tl-toast-progress" />
        </div>
      ))}
    </div>
  );

  return { showToast, ToastContainer };
}

// ── Confirm Dialog Hook ──
function useConfirm() {
  const [dialog, setDialog] = useState(null);

  const showConfirm = (message, onConfirm) => {
    setDialog({ message, onConfirm });
  };

  const handleConfirm = () => {
    if (dialog?.onConfirm) dialog.onConfirm();
    setDialog(null);
  };

  const handleCancel = () => setDialog(null);

  const ConfirmDialog = () =>
    dialog ? (
      <div className="tl-confirm-overlay">
        <div className="tl-confirm-box">
          <div className="tl-confirm-title">Confirm Action</div>
          <div className="tl-confirm-message">{dialog.message}</div>
          <div className="tl-confirm-buttons">
            <button className="tl-confirm-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button className="tl-confirm-btn" onClick={handleConfirm}>
              Yes, Delete
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return { showConfirm, ConfirmDialog };
}

function TeacherLectures() {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const { showToast, ToastContainer } = useToast();
  const { showConfirm, ConfirmDialog } = useConfirm();

  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    duration: "",
    lectureOrder: "",
    lectureType: "RECORDED",
  });

  // Modal control states
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [activeLecture, setActiveLecture] = useState(null);

  // Quiz Form States
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([
    { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }
  ]);

  // Assignment Form States
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [assignDueDate, setAssignDueDate] = useState("");

  // Live Session Form States
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDesc, setLiveDesc] = useState("");
  const [liveStartTime, setLiveStartTime] = useState("");
  const [liveMeetLink, setLiveMeetLink] = useState("");
  const [liveSessions, setLiveSessions] = useState([]);

  // Submissions Grading States
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [batchAssignments, setBatchAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [gradingSubId, setGradingSubId] = useState(null);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  useEffect(() => {
    loadLectures();
  }, [batchId]);

  const loadLectures = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/teacher/batch/${batchId}/lectures`);
      setLectures(res.data || []);
    } catch (error) {
      console.error(error);
      showToast("Failed to load lectures.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      videoUrl: "",
      duration: "",
      lectureOrder: "",
      lectureType: "RECORDED",
    });
    setIsEditing(false);
    setEditingLectureId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim() || !formData.videoUrl.trim() || !formData.duration || !formData.lectureOrder || !formData.lectureType) {
      showToast("All fields are required.", "error");
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      videoUrl: formData.videoUrl,
      duration: Number(formData.duration),
      lectureOrder: Number(formData.lectureOrder),
      lectureType: formData.lectureType,
    };

    try {
      if (isEditing) {
        await API.put(`/teacher/lecture/${editingLectureId}`, payload);
        showToast("Lecture updated successfully!");
      } else {
        await API.post(`/teacher/batch/${batchId}/lecture`, payload);
        showToast("Lecture added successfully!");
      }
      resetForm();
      loadLectures();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || "Operation failed.", "error");
    }
  };

  const handleEdit = (lecture) => {
    setFormData({
      title: lecture.title,
      description: lecture.description,
      videoUrl: lecture.videoUrl,
      duration: lecture.duration,
      lectureOrder: lecture.lectureOrder,
      lectureType: lecture.lectureType || "RECORDED",
    });
    setIsEditing(true);
    setEditingLectureId(lecture.lectureId);
  };

  const handleDelete = (lectureId) => {
    showConfirm("Are you sure you want to delete this lecture?", async () => {
      try {
        await API.delete(`/teacher/lecture/${lectureId}`);
        showToast("Lecture deleted successfully!");
        loadLectures();
      } catch (error) {
        console.error(error);
        showToast("Failed to delete lecture.", "error");
      }
    });
  };

  // ── Quiz Scheduling Actions ──
  const openQuizModal = async (lecture) => {
    setActiveLecture(lecture);
    setQuizTitle(`Quiz - ${lecture.title}`);
    setQuizQuestions([
      { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }
    ]);
    setShowQuizModal(true);

    // Try loading existing quiz
    try {
      const res = await API.get(`/quizzes/lecture/${lecture.lectureId}`);
      if (res.data) {
        setQuizTitle(res.data.title);
        setQuizQuestions(res.data.questions || []);
      }
    } catch (e) {
      console.log("No existing quiz found.");
    }
  };

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => [
      ...prev,
      { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" }
    ]);
  };

  const handleRemoveQuestion = (idx) => {
    setQuizQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleQuizQuestionChange = (idx, field, value) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: value } : q))
    );
  };

  const handleQuizSave = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/quizzes/batch/${batchId}/lecture/${activeLecture.lectureId}`, {
        title: quizTitle,
        questions: quizQuestions,
      });
      showToast("Quiz saved successfully! 🎉");
      setShowQuizModal(false);
    } catch (err) {
      showToast("Failed to save quiz.", "error");
    }
  };

  // ── Assignment Scheduling Actions ──
  const openAssignModal = async (lecture) => {
    setActiveLecture(lecture);
    setAssignTitle(`Assignment - ${lecture.title}`);
    setAssignDesc("");
    setAssignDueDate("");
    setShowAssignModal(true);

    try {
      const res = await API.get(`/assignments/lecture/${lecture.lectureId}`);
      if (res.data) {
        setAssignTitle(res.data.title);
        setAssignDesc(res.data.description);
        setAssignDueDate(res.data.dueDate);
      }
    } catch (e) {
      console.log("No existing assignment found.");
    }
  };

  const handleAssignSave = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/assignments/batch/${batchId}/lecture/${activeLecture.lectureId}`, {
        title: assignTitle,
        description: assignDesc,
        dueDate: assignDueDate,
      });
      showToast("Assignment scheduled successfully! 🎉");
      setShowAssignModal(false);
    } catch (err) {
      showToast("Failed to save assignment.", "error");
    }
  };

  // ── Live Sessions Scheduling Actions ──
  const openLiveModal = async () => {
    setLiveTitle("");
    setLiveDesc("");
    setLiveStartTime("");
    setLiveMeetLink("");
    setShowLiveModal(true);
    loadLiveSessions();
  };

  const loadLiveSessions = async () => {
    try {
      const res = await API.get(`/live-sessions/batch/${batchId}`);
      setLiveSessions(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLiveSave = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/live-sessions/batch/${batchId}`, {
        title: liveTitle,
        description: liveDesc,
        startTime: liveStartTime,
        meetLink: liveMeetLink,
      });
      showToast("Live session scheduled! 🚀");
      loadLiveSessions();
      setLiveTitle("");
      setLiveDesc("");
      setLiveStartTime("");
      setLiveMeetLink("");
    } catch (err) {
      showToast("Failed to schedule session.", "error");
    }
  };

  // ── Submissions Actions ──
  const openSubmissionsModal = async () => {
    setShowSubmissionsModal(true);
    setSubmissions([]);
    setGradingSubId(null);
    try {
      const res = await API.get(`/assignments/batch/${batchId}`);
      setBatchAssignments(res.data || []);
      if (res.data?.length > 0) {
        setSelectedAssignmentId(res.data[0].assignmentId);
        loadSubmissions(res.data[0].assignmentId);
      }
    } catch (err) {
      showToast("Failed to load batch assignments.", "error");
    }
  };

  const loadSubmissions = async (assignmentId) => {
    try {
      const res = await API.get(`/assignments/${assignmentId}/submissions`);
      setSubmissions(res.data || []);
    } catch (err) {
      showToast("Failed to load submissions.", "error");
    }
  };

  const handleGradingSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/assignments/submissions/${gradingSubId}/grade?grade=${encodeURIComponent(gradeScore)}&feedback=${encodeURIComponent(gradeFeedback)}`);
      showToast("Grading saved successfully! 🎓");
      setGradingSubId(null);
      setGradeScore("");
      setGradeFeedback("");
      loadSubmissions(selectedAssignmentId);
    } catch (err) {
      showToast("Failed to grade submission.", "error");
    }
  };

  return (
    <div className="tl-page">
      <ToastContainer />
      <ConfirmDialog />

      <div className="tl-header-row">
        <button className="tl-back-btn" onClick={() => navigate("/teacher/courses")}>
          ← Back to Courses
        </button>
        <h2 className="tl-title">Manage Lectures</h2>
        <div className="tl-header-actions">
          <button className="tl-btn-primary action-btn" onClick={openLiveModal}>
            🗓️ Schedule Live Class
          </button>
          <button className="tl-btn-secondary action-btn" onClick={openSubmissionsModal}>
            🎓 Grade Assignments
          </button>
        </div>
      </div>

      <div className="tl-grid">
        {/* Form Panel */}
        <div className="tl-card tl-form-card">
          <h3>{isEditing ? "Edit Lecture" : "Add New Lecture"}</h3>
          <form onSubmit={handleSubmit} className="tl-form">
            <div className="tl-form-group">
              <label>Lecture Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Introduction to Java"
                required
              />
            </div>

            <div className="tl-form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief summary of the lecture contents..."
                required
              />
            </div>

            <div className="tl-form-group">
              <label>Video / Meeting Link URL</label>
              <input
                type="text"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="https://example.com/video.mp4 or https://meet.google.com/..."
                required
              />
            </div>

            <div className="tl-form-group">
              <label>Lecture Type</label>
              <select
                name="lectureType"
                value={formData.lectureType}
                onChange={handleChange}
                required
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", fontSize: "1rem" }}
              >
                <option value="RECORDED">🎥 Recorded Lecture</option>
                <option value="LIVE">🔴 Live Session</option>
              </select>
            </div>

            <div className="tl-form-row">
              <div className="tl-form-group">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="45"
                  required
                  min="1"
                />
              </div>

              <div className="tl-form-group">
                <label>Lecture Order</label>
                <input
                  type="number"
                  name="lectureOrder"
                  value={formData.lectureOrder}
                  onChange={handleChange}
                  placeholder="1"
                  required
                  min="1"
                />
              </div>
            </div>

            <div className="tl-actions">
              <button type="submit" className="tl-btn-primary">
                {isEditing ? "Update Lecture" : "Add Lecture"}
              </button>
              {isEditing && (
                <button type="button" className="tl-btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Lectures List Panel */}
        <div className="tl-card tl-list-card">
          <h3>Lectures in Batch</h3>
          {loading ? (
            <div className="tl-loading">Loading lectures...</div>
          ) : lectures.length === 0 ? (
            <div className="tl-empty">No lectures added to this batch yet.</div>
          ) : (
            <div className="tl-list">
              {/* 🔴 Live / Online Lectures */}
              {lectures.filter(l => l.lectureType === "LIVE").length > 0 && (
                <div className="tl-section-header" style={{
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  color: "#b91c1c",
                  background: "#fee2e2",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  marginTop: "16px",
                  marginBottom: "8px",
                  borderLeft: "4px solid #ef4444"
                }}>
                  🔴 Online Lectures (Live Sessions)
                </div>
              )}
              {lectures.filter(l => l.lectureType === "LIVE").map((lecture) => (
                <div key={lecture.lectureId} className="tl-item" style={{ borderLeft: "3px solid #ef4444" }}>
                  <div className="tl-info">
                    <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                      <span className="tl-badge">Order: {lecture.lectureOrder}</span>
                      <span className="tl-badge live" style={{ background: "#fee2e2", color: "#ef4444", fontWeight: "600" }}>
                        🔴 LIVE
                      </span>
                    </div>
                    <h4>{lecture.title}</h4>
                    <p className="tl-desc">{lecture.description}</p>
                    <div className="tl-meta">
                      <span>⏳ {lecture.duration} min</span>
                      <span>🔗 <a href={lecture.videoUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#4f46e5", textDecoration: "underline", fontWeight: "600" }}>Join Meeting Link</a></span>
                    </div>
                  </div>
                  <div className="tl-item-actions">
                    <button className="tl-edit-btn" onClick={() => handleEdit(lecture)}>
                      Edit
                    </button>
                    <button className="tl-delete-btn" onClick={() => handleDelete(lecture.lectureId)}>
                      Delete
                    </button>
                    <div className="tl-interactive-btn-row">
                      <button className="tl-quiz-btn" onClick={() => openQuizModal(lecture)}>
                        ✍️ Setup Quiz
                      </button>
                      <button className="tl-assign-btn" onClick={() => openAssignModal(lecture)}>
                        📁 Setup Assignment
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* 🎥 Recorded / Offline Lectures */}
              {lectures.filter(l => l.lectureType !== "LIVE").length > 0 && (
                <div className="tl-section-header" style={{
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  color: "#1e3a8a",
                  background: "#dbeafe",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  marginTop: "24px",
                  marginBottom: "8px",
                  borderLeft: "4px solid #3b82f6"
                }}>
                  🎥 Offline Lectures (Recorded Classes)
                </div>
              )}
              {lectures.filter(l => l.lectureType !== "LIVE").map((lecture) => (
                <div key={lecture.lectureId} className="tl-item">
                  <div className="tl-info">
                    <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                      <span className="tl-badge">Order: {lecture.lectureOrder}</span>
                      <span className="tl-badge recorded" style={{ background: "#e0e7ff", color: "#4f46e5", fontWeight: "600" }}>
                        🎥 RECORDED
                      </span>
                    </div>
                    <h4>{lecture.title}</h4>
                    <p className="tl-desc">{lecture.description}</p>
                    <div className="tl-meta">
                      <span>⏳ {lecture.duration} min</span>
                      <span>🔗 {lecture.videoUrl.substring(0, 30)}...</span>
                    </div>
                  </div>
                  <div className="tl-item-actions">
                    <button className="tl-edit-btn" onClick={() => handleEdit(lecture)}>
                      Edit
                    </button>
                    <button className="tl-delete-btn" onClick={() => handleDelete(lecture.lectureId)}>
                      Delete
                    </button>
                    <div className="tl-interactive-btn-row">
                      <button className="tl-quiz-btn" onClick={() => openQuizModal(lecture)}>
                        ✍️ Setup Quiz
                      </button>
                      <button className="tl-assign-btn" onClick={() => openAssignModal(lecture)}>
                        📁 Setup Assignment
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Modal 1: Quiz Creation Modal ── */}
      {showQuizModal && (
        <div className="tl-modal-overlay">
          <div className="tl-modal-box large">
            <div className="tl-modal-header">
              <h3>Setup Quiz for "{activeLecture?.title}"</h3>
              <button className="close-btn" onClick={() => setShowQuizModal(false)}>✕</button>
            </div>
            <form onSubmit={handleQuizSave} className="tl-modal-form">
              <div className="tl-form-group">
                <label>Quiz Title</label>
                <input
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  required
                />
              </div>

              <div className="questions-scroll-section">
                <h4>Questions List</h4>
                {quizQuestions.map((q, idx) => (
                  <div key={idx} className="quiz-q-form-card">
                    <div className="card-header">
                      <h5>Question {idx + 1}</h5>
                      {quizQuestions.length > 1 && (
                        <button type="button" className="remove-q-btn" onClick={() => handleRemoveQuestion(idx)}>
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="tl-form-group">
                      <label>Question Text</label>
                      <input
                        type="text"
                        value={q.questionText}
                        onChange={(e) => handleQuizQuestionChange(idx, "questionText", e.target.value)}
                        required
                      />
                    </div>
                    <div className="options-grid">
                      {["optionA", "optionB", "optionC", "optionD"].map((opt, i) => (
                        <div key={opt} className="tl-form-group">
                          <label>Option {String.fromCharCode(65 + i)}</label>
                          <input
                            type="text"
                            value={q[opt] || ""}
                            onChange={(e) => handleQuizQuestionChange(idx, opt, e.target.value)}
                            required
                          />
                        </div>
                      ))}
                    </div>
                    <div className="tl-form-group select-group">
                      <label>Correct Answer Key</label>
                      <select
                        value={q.correctOption}
                        onChange={(e) => handleQuizQuestionChange(idx, "correctOption", e.target.value)}
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="tl-btn-secondary" onClick={handleAddQuestion}>
                  ➕ Add Question
                </button>
                <button type="submit" className="tl-btn-primary">
                  Save Quiz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 2: Assignment Creation Modal ── */}
      {showAssignModal && (
        <div className="tl-modal-overlay">
          <div className="tl-modal-box">
            <div className="tl-modal-header">
              <h3>Setup Assignment for "{activeLecture?.title}"</h3>
              <button className="close-btn" onClick={() => setShowAssignModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAssignSave} className="tl-modal-form">
              <div className="tl-form-group">
                <label>Assignment Title</label>
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  required
                />
              </div>
              <div className="tl-form-group">
                <label>Instructions / Description</label>
                <textarea
                  rows="4"
                  value={assignDesc}
                  onChange={(e) => setAssignDesc(e.target.value)}
                  required
                />
              </div>
              <div className="tl-form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={assignDueDate}
                  onChange={(e) => setAssignDueDate(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="tl-btn-primary full-width">Save Assignment</button>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 3: Live Session Calendar Modal ── */}
      {showLiveModal && (
        <div className="tl-modal-overlay">
          <div className="tl-modal-box large">
            <div className="tl-modal-header">
              <h3>Batch Schedule & Live Class Scheduler</h3>
              <button className="close-btn" onClick={() => setShowLiveModal(false)}>✕</button>
            </div>

            <div className="live-split-container">
              {/* Form Side */}
              <form onSubmit={handleLiveSave} className="tl-modal-form live-form-side">
                <h4>Schedule New Session</h4>
                <div className="tl-form-group">
                  <label>Session Title</label>
                  <input
                    type="text"
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="tl-form-group">
                  <label>Description</label>
                  <textarea
                    rows="3"
                    value={liveDesc}
                    onChange={(e) => setLiveDesc(e.target.value)}
                    required
                  />
                </div>
                <div className="tl-form-group">
                  <label>Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={liveStartTime}
                    onChange={(e) => setLiveStartTime(e.target.value)}
                    required
                  />
                </div>
                <div className="tl-form-group">
                  <label>Google Meet / Zoom URL</label>
                  <input
                    type="url"
                    value={liveMeetLink}
                    onChange={(e) => setLiveMeetLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    required
                  />
                </div>
                <button type="submit" className="tl-btn-primary full-width">Schedule Class</button>
              </form>

              {/* List Side */}
              <div className="live-sessions-list-side">
                <h4>Scheduled Live Classes</h4>
                <div className="live-sessions-scroll">
                  {liveSessions.length === 0 ? (
                    <p className="no-sessions">No sessions scheduled yet.</p>
                  ) : (
                    liveSessions.map((session) => (
                      <div key={session.sessionId} className="live-session-card-item">
                        <h5>{session.title}</h5>
                        <p>{session.description}</p>
                        <span className="time-tag">📅 {new Date(session.startTime).toLocaleString()}</span>
                        <a href={session.meetLink} target="_blank" rel="noreferrer" className="link-preview">Join URL</a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal 4: Grade Student Submissions Modal ── */}
      {showSubmissionsModal && (
        <div className="tl-modal-overlay">
          <div className="tl-modal-box large">
            <div className="tl-modal-header">
              <h3>Grade Student Submissions</h3>
              <button className="close-btn" onClick={() => setShowSubmissionsModal(false)}>✕</button>
            </div>

            <div className="submissions-selector-row">
              <label>Select Assignment:</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => {
                  setSelectedAssignmentId(e.target.value);
                  loadSubmissions(e.target.value);
                  setGradingSubId(null);
                }}
              >
                {batchAssignments.map((a) => (
                  <option key={a.assignmentId} value={a.assignmentId}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="submissions-split-container">
              {/* Left Column: Submissions Table */}
              <div className="submissions-list-column">
                <h4>Student Submissions</h4>
                <div className="subs-table-wrapper">
                  {submissions.length === 0 ? (
                    <p className="no-subs">No submissions received for this assignment yet.</p>
                  ) : (
                    <table className="subs-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Submitted Date</th>
                          <th>Grade</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {submissions.map((sub) => (
                          <tr key={sub.submissionId} className={gradingSubId === sub.submissionId ? "active" : ""}>
                            <td>{sub.student?.firstName} {sub.student?.lastName}</td>
                            <td>{new Date(sub.submittedAt).toLocaleDateString()}</td>
                            <td><span className="sub-grade-badge">{sub.grade || "Pending"}</span></td>
                            <td>
                              <button
                                className="grade-action-btn"
                                onClick={() => {
                                  setGradingSubId(sub.submissionId);
                                  setGradeScore(sub.grade || "");
                                  setGradeFeedback(sub.feedback || "");
                                }}
                              >
                                Grade
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Right Column: Grading Details Form */}
              <div className="grading-form-column">
                {gradingSubId ? (
                  <form onSubmit={handleGradingSubmit} className="tl-modal-form">
                    <h4>Grade Submission</h4>
                    {(() => {
                      const activeSub = submissions.find(s => s.submissionId === gradingSubId);
                      return (
                        <div className="sub-text-view-card">
                          <p><strong>Student:</strong> {activeSub?.student?.firstName} {activeSub?.student?.lastName}</p>
                          <p><strong>Submission Text:</strong></p>
                          <div className="sub-text-box">{activeSub?.submissionText}</div>
                          {activeSub?.fileUrl && (
                            <p>
                              <strong>Attachment Link:</strong>{" "}
                              <a href={activeSub.fileUrl} target="_blank" rel="noreferrer">
                                View Submitted File 🔗
                              </a>
                            </p>
                          )}
                        </div>
                      );
                    })()}
                    <div className="tl-form-group">
                      <label>Grade (e.g. A, B+, Pass, 85/100)</label>
                      <input
                        type="text"
                        value={gradeScore}
                        onChange={(e) => setGradeScore(e.target.value)}
                        placeholder="A+"
                        required
                      />
                    </div>
                    <div className="tl-form-group">
                      <label>Feedback</label>
                      <textarea
                        rows="3"
                        value={gradeFeedback}
                        onChange={(e) => setGradeFeedback(e.target.value)}
                        placeholder="Great work, clean answers..."
                        required
                      />
                    </div>
                    <button type="submit" className="tl-btn-primary full-width">Submit Grade</button>
                  </form>
                ) : (
                  <div className="select-prompt-card">
                    <p>Select a student submission from the table on the left to grade.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherLectures;
