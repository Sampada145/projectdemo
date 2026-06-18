// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./MyCourses.css";
// import { useNavigate } from "react-router-dom";

// function MyCourses() {
//   const [courses, setCourses] = useState([]);
//   const [ratings, setRatings] = useState({});
//   const [reviews, setReviews] = useState({});
//   const [ratedBatches, setRatedBatches] = useState({});
//   const navigate = useNavigate();

//   useEffect(() => {
//     loadMyCourses();

//     const storedRatings = {};
//     Object.keys(localStorage).forEach((key) => {
//       if (key.startsWith("rated_batch_")) {
//         const batchId = key.split("_")[2];
//         storedRatings[batchId] = true;
//       }
//     });

//     setRatedBatches(storedRatings);
//   }, []);

//   const loadMyCourses = async () => {
//     try {
//       const res = await API.get("/student/my-courses");
//       console.log("MY COURSES DATA =>", res.data); // debug
//       setCourses(res.data || []);
//     } catch (err) {
//       console.log(err);
//       alert("Failed to load purchased courses ❌");
//     }
//   };

//   // ⭐ select rating
//   const handleRating = (batchId, value) => {
//     if (!batchId) return;

//     setRatings((prev) => ({
//       ...prev,
//       [batchId]: value,
//     }));
//   };

//   // ⭐ submit rating batch-wise
//   const submitRating = async (courseId, batchId) => {
//     if (!batchId) {
//       alert("Batch ID missing ❌");
//       return;
//     }

//     if (!ratings[batchId]) {
//       alert("Please select rating ⭐");
//       return;
//     }

//     try {
//       await API.post("/student/rate-course", {
//         courseId,
//         batchId,
//         rating: ratings[batchId],
//         review: reviews[batchId] || "",
//       });

//       alert("Rating submitted successfully ⭐");

//       localStorage.setItem(`rated_batch_${batchId}`, "true");

//       setRatedBatches((prev) => ({
//         ...prev,
//         [batchId]: true,
//       }));

//       // clear form for this batch
//       setRatings((prev) => ({
//         ...prev,
//         [batchId]: 0,
//       }));

//       setReviews((prev) => ({
//         ...prev,
//         [batchId]: "",
//       }));

//       loadMyCourses();
//     } catch (err) {
//       console.log("RATING ERROR =>", err.response?.data || err.message);
//       alert(err.response?.data || "Error submitting rating ❌");
//     }
//   };

//   return (
//     <div className="mycourses-wrapper">
//       <h2 className="title">My Courses</h2>

//       {courses.length === 0 ? (
//         <p>No courses purchased ❌</p>
//       ) : (
//         <div className="mycourses-grid">
//           {courses.map((c) => (
//             <div className="mycourse-card" key={`${c.courseId}-${c.batchId}`}>
//               <div className="image-box">
//                 <img src={c.imageUrl} alt={c.courseName} />
//               </div>

//               <div className="course-body">
//                 <h3>{c.courseName}</h3>
//                 <p className="price">₹ {c.price}</p>

//                 <p>
//                   <strong>Batch:</strong> {c.batchName || "No Batch"}
//                 </p>

//                 {/* Debug remove later */}
//                 <p>
//                   <strong>Batch ID:</strong> {c.batchId ?? "NULL"}
//                 </p>
                
//   <button
//   className="start-learning-btn"
//   onClick={() => navigate(`/user/course/${c.courseId}/batch/${c.batchId}`)}
// >
//   Start Learning ▶
// </button>

//                 <p>
//                   <strong>Rating:</strong> ⭐ {c.averageRating || 0} / 5
//                 </p>

//                 {c.batchId ? (
//                   !(ratedBatches[c.batchId] || c.alreadyRated) ? (
//                     <div className="rating-box">
//                       <p>Rate this batch:</p>

//                       <div className="stars">
//                         {[1, 2, 3, 4, 5].map((star) => (
//                           <span
//                             key={star}
//                             className="star"
//                             style={{
//                               color:
//                                 star <= (ratings[c.batchId] || 0)
//                                   ? "#ffc107"
//                                   : "#ccc",
//                               cursor: "pointer",
//                               fontSize: "22px",
//                             }}
//                             onClick={() => handleRating(c.batchId, star)}
//                           >
//                             ★
//                           </span>
//                         ))}
//                       </div>

//                       <textarea
//                         placeholder="Write review..."
//                         value={reviews[c.batchId] || ""}
//                         onChange={(e) =>
//                           setReviews((prev) => ({
//                             ...prev,
//                             [c.batchId]: e.target.value,
//                           }))
//                         }
//                         className="review-box"
//                       />

//                       <button
//                         className="submit-rating-btn"
//                         onClick={() => submitRating(c.courseId, c.batchId)}
//                       >
//                         Submit Rating
//                       </button>
//                     </div>
//                   ) : (
//                     <p className="already-rated">
//                       ✅ You already rated this batch
//                     </p>
//                   )
//                 ) : (
//                   <p className="already-rated" style={{ color: "red" }}>
//                     ❌ Batch not assigned
//                   </p>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default MyCourses;



import React, { useEffect, useState, useCallback } from "react";
import API from "../../services/api";
import "./MyCourses.css";
import { useNavigate } from "react-router-dom";

/* ─── Toast System ─────────────────────────────────────────── */
let toastId = 0;

function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast--${t.type}`}
          onClick={() => removeToast(t.id)}
        >
          <span className="toast-icon">{t.icon}</span>
          <span className="toast-message">{t.message}</span>
          <button className="toast-close" onClick={() => removeToast(t.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", icon = null) => {
    const icons = { success: "✓", error: "✕", warning: "!", info: "i" };
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type, icon: icon || icons[type] }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, showToast, removeToast };
}

/* ─── Main Component ───────────────────────────────────────── */
function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [ratings, setRatings] = useState({});
  const [reviews, setReviews] = useState({});
  const [ratedBatches, setRatedBatches] = useState({});

  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadMyCourses();

    const storedRatings = {};
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("rated_batch_")) {
        const batchId = key.split("_")[2];
        storedRatings[batchId] = true;
      }
    });
    setRatedBatches(storedRatings);
  }, []);

  const loadMyCourses = async () => {
    try {
      const res = await API.get("/student/my-courses");
      console.log("MY COURSES DATA =>", res.data);
      setCourses(res.data || []);
    } catch (err) {
      console.log(err);
      showToast("Failed to load purchased courses", "error");
    }
  };

  const handleRating = (batchId, value) => {
    if (!batchId) return;
    setRatings((prev) => ({ ...prev, [batchId]: value }));
  };

  const submitRating = async (courseId, batchId) => {
    if (!batchId) {
      showToast("Batch ID missing", "error");
      return;
    }

    if (!ratings[batchId]) {
      showToast("Please select a rating first", "warning", "⭐");
      return;
    }

    try {
      await API.post("/student/rate-course", {
        courseId,
        batchId,
        rating: ratings[batchId],
        review: reviews[batchId] || "",
      });

      showToast("Rating submitted successfully!", "success", "⭐");

      localStorage.setItem(`rated_batch_${batchId}`, "true");

      setRatedBatches((prev) => ({ ...prev, [batchId]: true }));
      setRatings((prev) => ({ ...prev, [batchId]: 0 }));
      setReviews((prev) => ({ ...prev, [batchId]: "" }));

      loadMyCourses();
    } catch (err) {
      console.log("RATING ERROR =>", err.response?.data || err.message);
      showToast(err.response?.data || "Error submitting rating", "error");
    }
  };

  return (
    <div className="mycourses-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <h2 className="title">My Courses</h2>

      {courses.length === 0 ? (
        <p>No courses purchased ❌</p>
      ) : (
        <div className="mycourses-grid">
          {courses.map((c) => (
            <div className="mycourse-card" key={`${c.courseId}-${c.batchId}`}>
              <div 
                className="image-box"
                onClick={() => navigate(`/user/course/${c.courseId}/batch/${c.batchId}`)}
                style={{ cursor: "pointer" }}
              >
                <img src={c.imageUrl} alt={c.courseName} />
              </div>

              <div className="course-body">
                <h3>{c.courseName}</h3>
                <p className="price">₹ {c.price}</p>

                <p><strong>Batch:</strong> {c.batchName || "No Batch"}</p>

                <p><strong>Batch ID:</strong> {c.batchId ?? "NULL"}</p>

                <button
                  className="start-learning-btn"
                  onClick={() => navigate(`/user/course/${c.courseId}/batch/${c.batchId}`)}
                >
                  Start Learning ▶
                </button>

                <p><strong>Rating:</strong> ⭐ {c.averageRating || 0} / 5</p>

                {c.batchId ? (
                  !(ratedBatches[c.batchId] || c.alreadyRated) ? (
                    <div className="rating-box">
                      <p>Rate this batch:</p>

                      <div className="stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className="star"
                            style={{
                              color: star <= (ratings[c.batchId] || 0) ? "#ffc107" : "#ccc",
                              cursor: "pointer",
                              fontSize: "22px",
                            }}
                            onClick={() => handleRating(c.batchId, star)}
                          >
                            ★
                          </span>
                        ))}
                      </div>

                      <textarea
                        placeholder="Write review..."
                        value={reviews[c.batchId] || ""}
                        onChange={(e) =>
                          setReviews((prev) => ({ ...prev, [c.batchId]: e.target.value }))
                        }
                        className="review-box"
                      />

                      <button
                        className="submit-rating-btn"
                        onClick={() => submitRating(c.courseId, c.batchId)}
                      >
                        Submit Rating
                      </button>
                    </div>
                  ) : (
                    <p className="already-rated">✅ You already rated this batch</p>
                  )
                ) : (
                  <p className="already-rated" style={{ color: "red" }}>
                    ❌ Batch not assigned
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyCourses;