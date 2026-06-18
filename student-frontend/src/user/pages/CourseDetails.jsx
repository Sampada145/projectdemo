import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../services/api";
import "./CourseDetails.css";

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const codeTemplates = {
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
  python: `print("Hello, World!")`,
  c: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`
};

const renderVideoPlayer = (url) => {
  if (!url) return <div className="no-lecture">No lecture video URL.</div>;

  // 1. Google Drive check
  if (url.includes("drive.google.com")) {
    let fileId = "";
    const matchD = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (matchD && matchD[1]) {
      fileId = matchD[1];
    } else {
      const matchId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (matchId && matchId[1]) {
        fileId = matchId[1];
      }
    }

    if (fileId) {
      return (
        <div className="gdrive-player-container" style={{ position: "relative", width: "100%", height: "100%" }}>
          <iframe
            key={fileId}
            src={`https://drive.google.com/file/d/${fileId}/preview`}
            width="100%"
            height="100%"
            allow="autoplay; encrypted-media"
            allowFullScreen
            title="Google Drive Video Player"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
            style={{ border: "none", borderRadius: "8px", width: "100%", height: "100%" }}
          />
          <div 
            className="gdrive-popout-blocker" 
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "60px",
              height: "60px",
              background: "transparent",
              zIndex: 10,
              cursor: "default"
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          />
        </div>
      );
    }
  }

  // 2. YouTube check
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    let videoId = "";
    if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1]?.split(/[?#]/)[0];
    } else {
      const matchV = url.match(/[?&]v=([a-zA-Z0-9_-]+)/);
      if (matchV && matchV[1]) {
        videoId = matchV[1];
      } else {
        const matchEmbed = url.match(/\/embed\/([a-zA-Z0-9_-]+)/);
        if (matchEmbed && matchEmbed[1]) {
          videoId = matchEmbed[1];
        }
      }
    }

    if (videoId) {
      return (
        <iframe
          key={videoId}
          src={`https://www.youtube.com/embed/${videoId}`}
          width="100%"
          height="100%"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube Video Player"
          style={{ border: "none", borderRadius: "8px", width: "100%", height: "100%" }}
        />
      );
    }
  }

  // 3. Fallback to native HTML5 video player
  return (
    <video
      key={url}
      controls
      src={url}
      style={{ width: "100%", borderRadius: "8px" }}
    />
  );
};

function CourseDetails() {
  const { courseId, batchId } = useParams();

  const [course, setCourse] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [attendance, setAttendance] = useState(null);

  // Tab State
  const [activeTab, setActiveTab] = useState("lectures");

  // Quiz States
  const [quiz, setQuiz] = useState(null);
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  // Assignment States
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  // Discussion Board States
  const [discussions, setDiscussions] = useState([]);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newCommentText, setNewCommentText] = useState("");
  const [expandedPostId, setExpandedPostId] = useState(null);

  // Live Session States
  const [liveSessions, setLiveSessions] = useState([]);

  // Compiler States
  const [compilerLang, setCompilerLang] = useState("python");
  const [compilerCode, setCompilerCode] = useState(codeTemplates.python);
  const [compilerOutput, setCompilerOutput] = useState("");
  const [compilerError, setCompilerError] = useState("");
  const [compilerLoading, setCompilerLoading] = useState(false);
  const [viewMode, setViewMode] = useState("normal"); // "normal" | "fullscreen" | "focus"

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setCompilerLang(lang);
    setCompilerCode(codeTemplates[lang] || "");
  };

  const runCode = async () => {
    setCompilerLoading(true);
    setCompilerOutput("");
    setCompilerError("");
    try {
      const res = await API.post("/user/compiler/run", {
        language: compilerLang,
        code: compilerCode
      });
      setCompilerOutput(res.data.output || "");
      setCompilerError(res.data.error || "");
    } catch (err) {
      setCompilerError(err.response?.data?.error || err.message || "Failed to run code ❌");
    } finally {
      setCompilerLoading(false);
    }
  };

  const loadCourseDetails = async () => {
    try {
      const res = await API.get(`/student/course/${courseId}/batch/${batchId}`);
      setCourse(res.data);
      if (res.data.lectures?.length > 0) {
        setSelectedLecture((prev) => {
          if (prev) {
            const updated = res.data.lectures.find((l) => l.lectureId === prev.lectureId);
            return updated || res.data.lectures[0];
          }
          return res.data.lectures[0];
        });
      } else {
        setSelectedLecture(null);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const loadAttendance = async () => {
    try {
      const res = await API.get(`/student/my-attendance?batchId=${batchId}`);
      setAttendance(res.data);
    } catch (error) {
      console.log("Error loading attendance:", error);
    }
  };

  useEffect(() => {
    loadCourseDetails();
    loadAttendance();
  }, [courseId, batchId]);

  // Handle Tab-specific loaders
  useEffect(() => {
    if (selectedLecture) {
      fetchQuizData(selectedLecture.lectureId);
      fetchAssignmentData(selectedLecture.lectureId);
    }
  }, [selectedLecture]);

  useEffect(() => {
    if (activeTab === "discussions") {
      fetchDiscussions(batchId);
    } else if (activeTab === "live") {
      fetchLiveSessions(batchId);
    }
  }, [activeTab, batchId]);

  // Quiz Fetch
  const fetchQuizData = async (lecId) => {
    try {
      const qRes = await API.get(`/quizzes/lecture/${lecId}`);
      setQuiz(qRes.data);
      if (qRes.data) {
        const attemptRes = await API.get(`/quizzes/${qRes.data.quizId}/attempt`);
        setQuizAttempt(attemptRes.data);
      } else {
        setQuizAttempt(null);
      }
      setSelectedAnswers({});
    } catch (e) {
      setQuiz(null);
      setQuizAttempt(null);
    }
  };

  // Assignment Fetch
  const fetchAssignmentData = async (lecId) => {
    try {
      const aRes = await API.get(`/assignments/lecture/${lecId}`);
      setAssignment(aRes.data);
      if (aRes.data) {
        const subRes = await API.get(`/assignments/${aRes.data.assignmentId}/submission`);
        setSubmission(subRes.data);
        if (subRes.data) {
          setSubmissionText(subRes.data.submissionText || "");
          setFileUrl(subRes.data.fileUrl || "");
        } else {
          setSubmissionText("");
          setFileUrl("");
        }
      } else {
        setSubmission(null);
        setSubmissionText("");
        setFileUrl("");
      }
    } catch (e) {
      setAssignment(null);
      setSubmission(null);
    }
  };

  // Discussions Fetch
  const fetchDiscussions = async (bId) => {
    try {
      const res = await API.get(`/discussions/batch/${bId}`);
      setDiscussions(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  // Live Sessions Fetch
  const fetchLiveSessions = async (bId) => {
    try {
      const res = await API.get(`/live-sessions/batch/${bId}`);
      setLiveSessions(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkCompleted = async (lectureId) => {
    try {
      await API.post(`/student/lecture/${lectureId}/complete`);
      await loadCourseDetails();
    } catch (error) {
      console.error(error);
      alert("Failed to mark lecture as completed ❌");
    }
  };

  // Quiz Actions
  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (!quiz) return;
    const answersPayload = Object.keys(selectedAnswers).map((qId) => ({
      questionId: parseInt(qId),
      selectedOption: selectedAnswers[qId],
    }));

    try {
      const res = await API.post(`/quizzes/${quiz.quizId}/submit`, answersPayload);
      setQuizAttempt(res.data);
    } catch (err) {
      alert("Failed to submit quiz ❌");
    }
  };

  const handleSelectOption = (qId, option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: option,
    }));
  };

  // Assignment Actions
  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!assignment) return;
    try {
      const res = await API.post(`/assignments/${assignment.assignmentId}/submit`, {
        submissionText,
        fileUrl,
      });
      setSubmission(res.data);
      alert("Assignment submitted! 🎉");
    } catch (err) {
      alert("Failed to submit assignment ❌");
    }
  };

  // Discussion Actions
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    try {
      await API.post(`/discussions/batch/${batchId}`, {
        title: newPostTitle,
        content: newPostContent,
      });
      setNewPostTitle("");
      setNewPostContent("");
      fetchDiscussions(batchId);
    } catch (err) {
      alert("Failed to create post ❌");
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    try {
      await API.post(`/discussions/post/${postId}/comment`, {
        content: newCommentText,
      });
      setNewCommentText("");
      fetchDiscussions(batchId);
    } catch (err) {
      alert("Failed to add comment ❌");
    }
  };

  if (!course) return <p style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>Loading...</p>;

  const totalLectures = course.lectures?.length || 0;
  const completedLectures = course.lectures?.filter((l) => l.completed).length || 0;
  const progressPercent = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

  return (
    <div className="course-details-page">
      {/* ── Top Section ── */}
      <div className="course-top">
        <div className="course-top-thumbnail">
          <img src={course.imageUrl} alt={course.courseName} />
          <div className="thumb-overlay" />
        </div>

        <div className="course-info">
          <h2>{course.courseName}</h2>
          <p className="course-description">{course.description}</p>

          <div className="course-meta-grid">
            <div className="meta-chip">
              <span className="meta-label">Batch</span>
              <span className="meta-value">{course.batchName}</span>
            </div>
            <div className="meta-chip">
              <span className="meta-label">Price</span>
              <span className="meta-value price">₹ {course.price}</span>
            </div>
            <div className="meta-chip">
              <span className="meta-label">Lectures</span>
              <span className="meta-value">{course.totalLectures}</span>
            </div>
            <div className="meta-chip">
              <span className="meta-label">Duration</span>
              <span className="meta-value">{course.totalDuration} min</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Container ── */}
      <div className="course-stats-container">
        <div className="stat-card progress-card">
          <div className="stat-card-header">
            <h4>Course Completion Progress</h4>
            <span className="percent-label">{progressPercent}%</span>
          </div>
          <div className="stat-progress-bar-bg">
            <div className="stat-progress-bar-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="stat-card-desc">{completedLectures} of {totalLectures} lectures completed</p>
        </div>

        <div className="stat-card attendance-card">
          <h4>My Attendance Status</h4>
          {attendance ? (
            <div className="attendance-body">
              <div className="attendance-metric">
                <span className="attendance-percent">{attendance.percentage}%</span>
                <span className="attendance-badge-text">Attendance Rating</span>
              </div>
              <div className="attendance-details">
                <p><strong>Total Classes:</strong> {attendance.totalClasses}</p>
                <p><strong>Classes Attended:</strong> {attendance.presentClasses}</p>
              </div>
            </div>
          ) : (
            <p className="no-attendance-text">No attendance records found yet</p>
          )}
        </div>
      </div>

      {/* ── Tabs Row ── */}
      <div className="course-tabs-header">
        <button className={`tab-btn ${activeTab === "lectures" ? "active" : ""}`} onClick={() => setActiveTab("lectures")}>
          🎥 Lectures & Progress
        </button>
        <button className={`tab-btn ${activeTab === "quizzes" ? "active" : ""}`} onClick={() => setActiveTab("quizzes")}>
          ✍️ Interactive Quizzes
        </button>
        <button className={`tab-btn ${activeTab === "assignments" ? "active" : ""}`} onClick={() => setActiveTab("assignments")}>
          📁 Assignments
        </button>
        <button className={`tab-btn ${activeTab === "discussions" ? "active" : ""}`} onClick={() => setActiveTab("discussions")}>
          💬 Q&A Forum
        </button>
        <button className={`tab-btn ${activeTab === "live" ? "active" : ""}`} onClick={() => setActiveTab("live")}>
          🗓️ Live Classes
        </button>
      </div>

      {/* ── Tab Content Panel ── */}
      <div className="tab-content-panel">
        
        {/* LECTURES TAB */}
        {activeTab === "lectures" && (
          viewMode === "fullscreen" ? (
            <div className="fullscreen-video-layout" style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              zIndex: 999999,
              background: "#000000",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <button 
                className="exit-fullscreen-btn" 
                onClick={() => setViewMode("normal")}
                style={{
                  position: "absolute",
                  top: "20px",
                  right: "20px",
                  zIndex: 1000000,
                  background: "#ef4444",
                  color: "#ffffff",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(239, 68, 68, 0.4)",
                  fontSize: "0.9rem"
                }}
              >
                ✕ Exit Full Screen
              </button>
              <div className="fullscreen-video-wrapper" style={{
                width: "100%",
                height: "100%",
                maxWidth: "100vw",
                maxHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#000"
              }}>
                {selectedLecture ? (
                  selectedLecture.lectureType === "LIVE" ? (
                    <div className="live-lecture-container-split" style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      width: "100%",
                      minHeight: "350px",
                      background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                      color: "#ffffff",
                      padding: "40px",
                      textAlign: "center"
                    }}>
                      <div className="live-pulse" style={{
                        width: "20px",
                        height: "20px",
                        background: "#ef4444",
                        borderRadius: "50%",
                        marginBottom: "16px",
                        boxShadow: "0 0 0 8px rgba(239, 68, 68, 0.4)"
                      }}></div>
                      <h3 style={{ fontSize: "2rem", marginBottom: "16px", fontWeight: "700", color: "#ffffff" }}>Live Session 🔴</h3>
                      <a 
                        href={selectedLecture.videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="join-live-btn"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          background: "#ffffff",
                          color: "#4f46e5",
                          padding: "14px 28px",
                          borderRadius: "9999px",
                          fontSize: "1.1rem",
                          fontWeight: "600",
                          textDecoration: "none",
                          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                          transition: "all 0.2s ease"
                        }}
                      >
                        Join Session 🚀
                      </a>
                    </div>
                  ) : (
                    renderVideoPlayer(selectedLecture.videoUrl)
                  )
                ) : (
                  <div className="no-lecture">No lecture available.</div>
                )}
              </div>
            </div>
          ) : viewMode === "focus" ? (
            <div className="focus-mode-container">
              {/* Sleek Header Bar */}
              <div className="focus-mode-header">
                <span className="focus-mode-title">🎥 Focus Mode | {course.courseName}</span>
                <button className="exit-focus-btn-header" onClick={() => setViewMode("normal")}>
                  ✕ Exit Focus Mode
                </button>
              </div>

              {/* Grid Content Split */}
              <div className="focus-mode-content">
                {/* Left 1/2 Panel - Lecture Video & Info */}
                <div className="focus-lecture-left">
                  <div className="focus-video-section">
                    <div className="focus-video-header-row">
                      <span className="focus-video-title">🎥 {selectedLecture?.title || "Lecture Video"}</span>
                      <button
                        className="view-mode-btn"
                        onClick={() => setViewMode("fullscreen")}
                        style={{
                          background: "rgba(255, 255, 255, 0.1)",
                          color: "#ffffff",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          fontSize: "0.8rem",
                          fontWeight: "700",
                          cursor: "pointer"
                        }}
                      >
                        Full Screen
                      </button>
                    </div>
                    {selectedLecture ? (
                      <>
                        <div className="focus-video-wrapper">
                          {selectedLecture.lectureType === "LIVE" ? (
                            <div className="live-lecture-container-split" style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              height: "100%",
                              minHeight: "220px",
                              background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                              borderRadius: "12px",
                              color: "#ffffff",
                              padding: "20px",
                              textAlign: "center",
                              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)"
                            }}>
                              <div className="live-pulse" style={{
                                width: "15px",
                                height: "15px",
                                background: "#ef4444",
                                borderRadius: "50%",
                                marginBottom: "12px",
                                boxShadow: "0 0 0 6px rgba(239, 68, 68, 0.4)"
                              }}></div>
                              <h3 style={{ fontSize: "1.3rem", marginBottom: "8px", fontWeight: "700", color: "#ffffff" }}>Live Session 🔴</h3>
                              <a 
                                href={selectedLecture.videoUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="join-live-btn"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  background: "#ffffff",
                                  color: "#4f46e5",
                                  padding: "10px 20px",
                                  borderRadius: "9999px",
                                  fontSize: "0.95rem",
                                  fontWeight: "600",
                                  textDecoration: "none",
                                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                                  transition: "all 0.2s ease"
                                }}
                              >
                                Join Session 🚀
                              </a>
                            </div>
                          ) : (
                            renderVideoPlayer(selectedLecture.videoUrl)
                          )}
                        </div>
                        <div className="focus-lecture-detail">
                          <div className="focus-lecture-header-action">
                            <h4>{selectedLecture.title}</h4>
                            <button
                              className={`lecture-complete-btn ${selectedLecture.completed ? "completed" : ""}`}
                              onClick={() => handleMarkCompleted(selectedLecture.lectureId)}
                              disabled={selectedLecture.completed}
                              style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                            >
                              {selectedLecture.completed ? "✓ Done" : "Complete"}
                            </button>
                          </div>
                          <p>{selectedLecture.description}</p>
                        </div>
                      </>
                    ) : (
                      <div className="no-lecture">No lecture available.</div>
                    )}
                  </div>
                </div>

                {/* Right 1/2 Panel - Inbuilt Online Compiler */}
                <div className="focus-compiler-right">
                  <div className="compiler-card">
                    <div className="compiler-header">
                      <div className="compiler-title">🖥️ Interactive Coding Terminal</div>
                      <div className="compiler-settings">
                        <label htmlFor="lang-select">Language: </label>
                        <select
                          id="lang-select"
                          value={compilerLang}
                          onChange={handleLanguageChange}
                          className="lang-dropdown"
                        >
                          <option value="python">🐍 Python 3</option>
                          <option value="java">☕ Java</option>
                          <option value="c">💿 C (Clang)</option>
                          <option value="cpp">⚙️ C++ (Clang++)</option>
                        </select>
                      </div>
                    </div>

                    <div className="editor-container">
                      <textarea
                        value={compilerCode}
                        onChange={(e) => setCompilerCode(e.target.value)}
                        className="code-editor"
                        placeholder="Write your code here..."
                        spellCheck="false"
                      />
                    </div>

                    <div className="compiler-actions">
                      <button
                        onClick={runCode}
                        disabled={compilerLoading}
                        className="run-btn"
                      >
                        {compilerLoading ? "⏳ Executing..." : "▶ Run Code"}
                      </button>
                    </div>

                    <div className="console-output">
                      <div className="console-header">💻 Console Output</div>
                      <div className="console-content">
                        {compilerOutput && <pre className="stdout">{compilerOutput}</pre>}
                        {compilerError && <pre className="stderr">{compilerError}</pre>}
                        {!compilerOutput && !compilerError && (
                          <span className="console-placeholder">Click "Run Code" to view output console here...</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* NORMAL VIEW (default, compiler hidden) */
            <div className="course-content">
              {/* Left Column: Video player & details */}
              <div className="video-section">
                {selectedLecture ? (
                  <>
                    <div className="video-wrapper">
                      {selectedLecture.lectureType === "LIVE" ? (
                        <div className="live-lecture-container" style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          height: "100%",
                          minHeight: "350px",
                          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                          borderRadius: "12px",
                          color: "#ffffff",
                          padding: "20px",
                          textAlign: "center",
                          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)"
                        }}>
                          <div className="live-pulse" style={{
                            width: "15px",
                            height: "15px",
                            background: "#ef4444",
                            borderRadius: "50%",
                            marginBottom: "12px",
                            boxShadow: "0 0 0 6px rgba(239, 68, 68, 0.4)"
                          }}></div>
                          <h3 style={{ fontSize: "1.5rem", marginBottom: "8px", fontWeight: "700", color: "#ffffff" }}>Live Session 🔴</h3>
                          <a 
                            href={selectedLecture.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="join-live-btn"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              background: "#ffffff",
                              color: "#4f46e5",
                              padding: "12px 24px",
                              borderRadius: "9999px",
                              fontSize: "1rem",
                              fontWeight: "600",
                              textDecoration: "none",
                              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                              transition: "all 0.2s ease"
                            }}
                          >
                            Join Session 🚀
                          </a>
                        </div>
                      ) : (
                        renderVideoPlayer(selectedLecture.videoUrl)
                      )}
                    </div>
                    <div className="lecture-detail">
                      <div className="lecture-header-action" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "12px" }}>
                        <h3 style={{ margin: 0, fontSize: "1.3rem", fontWeight: "700", fontFamily: "'Sora', sans-serif", color: "var(--text-heading)" }}>{selectedLecture.title}</h3>
                        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                          <button
                            className="view-mode-btn fullscreen-btn"
                            onClick={() => setViewMode("fullscreen")}
                          >
                            Full Screen
                          </button>
                          <button
                            className="view-mode-btn focus-mode-btn"
                            onClick={() => setViewMode("focus")}
                          >
                            Focus Mode
                          </button>
                          <button
                            className={`lecture-complete-btn ${selectedLecture.completed ? "completed" : ""}`}
                            onClick={() => handleMarkCompleted(selectedLecture.lectureId)}
                            disabled={selectedLecture.completed}
                            style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                          >
                            {selectedLecture.completed ? "✓ Done" : "Complete"}
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: "0.95rem", color: "var(--text-body)", lineHeight: "1.6" }}>{selectedLecture.description}</p>
                    </div>
                  </>
                ) : (
                  <div className="no-lecture">No lecture available.</div>
                )}
              </div>

              {/* Right Column: Lecture List */}
              <div className="lecture-list">
                <div className="lecture-list-header">
                  <h3>Lectures</h3>
                  {course.lectures?.length > 0 && <span className="lecture-count-badge">{course.lectures.length}</span>}
                </div>
                <div className="lecture-list-scroll">
                  {course.lectures?.length > 0 ? (
                    <>
                      {/* 🔴 Online Lectures / Live Sessions */}
                      {course.lectures.filter(l => l.lectureType === "LIVE").length > 0 && (
                        <div className="lecture-section-header online-header">🔴 Online Lectures (Live)</div>
                      )}
                      {course.lectures.filter(l => l.lectureType === "LIVE").map((lecture) => (
                        <div
                          key={lecture.lectureId}
                          className={`lecture-item live-item ${selectedLecture?.lectureId === lecture.lectureId ? "active" : ""} ${lecture.completed ? "finished" : ""}`}
                          onClick={() => setSelectedLecture(lecture)}
                        >
                          <div className="lecture-order">🔴</div>
                          <div className="lecture-item-body">
                            <h4>{lecture.title}</h4>
                            <p>{lecture.duration} min • Join Session</p>
                          </div>
                        </div>
                      ))}

                      {/* 🎥 Offline Lectures / Recorded Classes */}
                      {course.lectures.filter(l => l.lectureType !== "LIVE").length > 0 && (
                        <div className="lecture-section-header offline-header">🎥 Offline Lectures (Recorded)</div>
                      )}
                      {course.lectures.filter(l => l.lectureType !== "LIVE").map((lecture) => (
                        <div
                          key={lecture.lectureId}
                          className={`lecture-item ${selectedLecture?.lectureId === lecture.lectureId ? "active" : ""} ${lecture.completed ? "finished" : ""}`}
                          onClick={() => setSelectedLecture(lecture)}
                        >
                          <div className="lecture-order">{lecture.completed ? "✓" : lecture.lectureOrder}</div>
                          <div className="lecture-item-body">
                            <h4>{lecture.title}</h4>
                            <p>{lecture.duration} min</p>
                          </div>
                        </div>
                      ))}
                    </>
                  ) : (
                    <p style={{ padding: "12px", color: "#94a3b8", textAlign: "center", fontSize: "0.85rem" }}>No lectures found</p>
                  )}
                </div>
              </div>
            </div>
          )
        )}

        {/* QUIZZES TAB */}
        {activeTab === "quizzes" && (
          <div className="interactive-quiz-section">
            {!selectedLecture ? (
              <p className="no-item-selected">Select a lecture to view its quiz.</p>
            ) : !quiz ? (
              <div className="empty-state">
                <span className="empty-icon">📝</span>
                <p>No quiz scheduled for this lecture yet.</p>
              </div>
            ) : quizAttempt ? (
              <div className="quiz-result-card">
                <h3>Quiz Results: {quiz.title}</h3>
                <div className="result-score-gauge">
                  <span className="score">{quizAttempt.score} / {quizAttempt.totalQuestions}</span>
                  <span className={`pass-badge ${quizAttempt.passed ? "passed" : "failed"}`}>
                    {quizAttempt.passed ? "PASSED" : "FAILED"}
                  </span>
                </div>
                <p className="result-time">Completed on: {new Date(quizAttempt.attemptedAt).toLocaleString()}</p>
                <div className="question-review-list">
                  {quiz.questions?.map((q, idx) => (
                    <div key={q.questionId} className="question-review-item">
                      <p><strong>Q{idx + 1}:</strong> {q.questionText}</p>
                      <span className="correct-answer">Correct Option: <strong>{q.correctOption}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuizSubmit} className="quiz-form">
                <h3>Quiz: {quiz.title}</h3>
                <div className="questions-list">
                  {quiz.questions?.map((q, idx) => (
                    <div key={q.questionId} className="quiz-question-card">
                      <p className="q-text"><strong>Q{idx + 1}:</strong> {q.questionText}</p>
                      <div className="options-grid">
                        {["A", "B", "C", "D"].map((opt) => {
                          const optionText = q[`option${opt}`];
                          if (!optionText) return null;
                          return (
                            <label key={opt} className={`option-label ${selectedAnswers[q.questionId] === opt ? "selected" : ""}`}>
                              <input
                                type="radio"
                                name={`q-${q.questionId}`}
                                value={opt}
                                checked={selectedAnswers[q.questionId] === opt}
                                onChange={() => handleSelectOption(q.questionId, opt)}
                                required
                              />
                              <span className="opt-indicator">{opt}</span>
                              <span className="opt-text">{optionText}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <button type="submit" className="submit-quiz-btn">Submit Answers</button>
              </form>
            )}
          </div>
        )}

        {/* ASSIGNMENTS TAB */}
        {activeTab === "assignments" && (
          <div className="assignment-section">
            {!selectedLecture ? (
              <p className="no-item-selected">Select a lecture to view its assignment.</p>
            ) : !assignment ? (
              <div className="empty-state">
                <span className="empty-icon">📁</span>
                <p>No assignments scheduled for this lecture yet.</p>
              </div>
            ) : (
              <div className="assignment-layout">
                <div className="assignment-details-card">
                  <h3>Assignment: {assignment.title}</h3>
                  <p className="desc">{assignment.description}</p>
                  <span className="due-date">📅 Due Date: {assignment.dueDate}</span>
                </div>

                <div className="submission-form-card">
                  {submission?.grade ? (
                    <div className="grade-badge-card">
                      <h4>Graded: <span className="grade">{submission.grade}</span></h4>
                      <p><strong>Feedback:</strong> {submission.feedback || "No feedback provided yet."}</p>
                      <p className="sub-time">Submitted: {new Date(submission.submittedAt).toLocaleDateString()}</p>
                    </div>
                  ) : submission ? (
                    <div className="pending-grading-card">
                      <span className="pending-badge">⏳ Pending Grading</span>
                      <p>You have submitted this assignment. You can update it below if needed.</p>
                    </div>
                  ) : null}

                  <form onSubmit={handleAssignmentSubmit} className="sub-form">
                    <h4>{submission ? "Update Submission" : "Submit Assignment"}</h4>
                    <div className="form-group">
                      <label>Submission Text / Comments</label>
                      <textarea
                        rows="4"
                        placeholder="Write your explanation or comments..."
                        value={submissionText}
                        onChange={(e) => setSubmissionText(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>File URL (Drive, GitHub, etc.)</label>
                      <input
                        type="url"
                        placeholder="https://github.com/... or Google Drive Link"
                        value={fileUrl}
                        onChange={(e) => setFileUrl(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="submit-sub-btn">
                      {submission ? "Update Submission" : "Submit"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* DISCUSSIONS TAB */}
        {activeTab === "discussions" && (
          <div className="discussions-section">
            <div className="discussions-header">
              <h3>Community Q&A Forum</h3>
              <p>Discuss concepts, ask questions, and help fellow batchmates.</p>
            </div>

            <div className="discussions-layout">
              {/* Left Column: Create Post */}
              <div className="create-post-card">
                <h4>Ask a Question</h4>
                <form onSubmit={handleCreatePost} className="post-form">
                  <input
                    type="text"
                    placeholder="Brief Title (e.g., Error in Java 25 Setup)"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    required
                  />
                  <textarea
                    rows="4"
                    placeholder="Describe your question or thoughts in detail..."
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    required
                  />
                  <button type="submit" className="create-post-btn">Post Thread</button>
                </form>
              </div>

              {/* Right Column: List Posts */}
              <div className="posts-list-column">
                <h4>Recent Threads</h4>
                {discussions.length === 0 ? (
                  <p className="no-threads">No threads created yet. Be the first to start a conversation!</p>
                ) : (
                  discussions.map((post) => {
                    const isExpanded = expandedPostId === post.postId;
                    return (
                      <div key={post.postId} className="post-thread-card">
                        <div className="post-thread-header" onClick={() => setExpandedPostId(isExpanded ? null : post.postId)}>
                          <div className="author-meta">
                            <span className="author-avatar">{post.author?.firstName?.[0] || "U"}</span>
                            <div className="author-info">
                              <h5>{post.title}</h5>
                              <p>By {post.author?.firstName} {post.author?.lastName} • {new Date(post.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <span className="expand-indicator">{isExpanded ? "▲" : "▼"}</span>
                        </div>

                        {isExpanded && (
                          <div className="post-thread-body">
                            <p className="post-content">{post.content}</p>

                            <div className="comments-section">
                              <h6>Comments / Replies ({post.comments?.length || 0})</h6>
                              <div className="comments-list">
                                {post.comments?.map((comment) => (
                                  <div key={comment.commentId} className="comment-item">
                                    <div className="comment-meta">
                                      <strong>{comment.author?.firstName} {comment.author?.lastName}</strong>
                                      <span>{new Date(comment.createdAt).toLocaleString()}</span>
                                    </div>
                                    <p className="comment-content">{comment.content}</p>
                                  </div>
                                ))}
                              </div>

                              <form onSubmit={(e) => handleAddComment(e, post.postId)} className="comment-form">
                                <input
                                  type="text"
                                  placeholder="Write a reply..."
                                  value={newCommentText}
                                  onChange={(e) => setNewCommentText(e.target.value)}
                                  required
                                />
                                <button type="submit">Reply</button>
                              </form>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* LIVE CLASSES TAB */}
        {activeTab === "live" && (
          <div className="live-classes-section">
            <div className="live-classes-header">
              <h3>Live & Virtual Classroom Session Calendar</h3>
              <p>Upcoming Google Meet / Zoom interactive sessions scheduled by the instructors.</p>
            </div>

            {liveSessions.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🗓️</span>
                <p>No live classes scheduled for this batch currently.</p>
              </div>
            ) : (
              <div className="sessions-grid">
                {liveSessions.map((session) => {
                  const startTime = new Date(session.startTime);
                  const isUpcoming = startTime > new Date();
                  return (
                    <div key={session.sessionId} className={`session-card ${isUpcoming ? "upcoming" : "past"}`}>
                      <div className="session-status-badge">{isUpcoming ? "Scheduled" : "Concluded"}</div>
                      <h4>{session.title}</h4>
                      <p className="desc">{session.description}</p>
                      <div className="session-time-meta">
                        <span>🕒 {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span>📅 {startTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      </div>
                      {session.meetLink && (
                        <a
                          href={session.meetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="join-session-btn"
                        >
                          Join Session 🚀
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseDetails;