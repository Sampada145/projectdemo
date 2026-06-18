// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./AdminLectures.css";

// function AdminLectures() {
//   const [courses, setCourses] = useState([]);
//   const [batches, setBatches] = useState([]);
//   const [lectures, setLectures] = useState([]);

//   const [selectedCourseId, setSelectedCourseId] = useState("");
//   const [selectedBatchId, setSelectedBatchId] = useState("");

//   const [isEditing, setIsEditing] = useState(false);
//   const [editingLectureId, setEditingLectureId] = useState(null);

//   const [lectureData, setLectureData] = useState({
//     title: "",
//     description: "",
//     videoUrl: "",
//     duration: "",
//     lectureOrder: "",
//   });

//   useEffect(() => {
//     loadCourses();
//   }, []);

//   const loadCourses = async () => {
//     try {
//       const res = await API.get("/admin/courses");
//       setCourses(res.data || []);
//     } catch (error) {
//       console.log(error);
//       alert("Failed to load courses ❌");
//     }
//   };

//   const loadLectures = async (batchId) => {
//     try {
//       const res = await API.get(`/admin/batch/${batchId}/lectures`);
//       setLectures(res.data || []);
//     } catch (error) {
//       console.log(error);
//       setLectures([]);
//     }
//   };

//   const handleCourseChange = (e) => {
//     const courseId = e.target.value;
//     setSelectedCourseId(courseId);
//     setSelectedBatchId("");
//     setLectures([]);

//     const selectedCourse = courses.find(
//       (course) => course.courseId === Number(courseId)
//     );

//     setBatches(selectedCourse?.batches || []);
//   };

//   const handleBatchChange = async (e) => {
//     const batchId = e.target.value;
//     setSelectedBatchId(batchId);
//     resetForm();

//     if (batchId) {
//       loadLectures(batchId);
//     }
//   };

//   const handleChange = (e) => {
//     setLectureData({
//       ...lectureData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const resetForm = () => {
//     setLectureData({
//       title: "",
//       description: "",
//       videoUrl: "",
//       duration: "",
//       lectureOrder: "",
//     });
//     setIsEditing(false);
//     setEditingLectureId(null);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!selectedBatchId) {
//       alert("Please select batch ❌");
//       return;
//     }

//     const payload = {
//       title: lectureData.title,
//       description: lectureData.description,
//       videoUrl: lectureData.videoUrl,
//       duration: Number(lectureData.duration),
//       lectureOrder: Number(lectureData.lectureOrder),
//     };

//     try {
//       if (isEditing) {
//         await API.put(`/admin/lecture/${editingLectureId}`, payload);
//         alert("Lecture updated successfully ✅");
//       } else {
//         await API.post(`/admin/batch/${selectedBatchId}/lecture`, payload);
//         alert("Lecture added successfully ✅");
//       }

//       resetForm();
//       loadLectures(selectedBatchId);
//     } catch (error) {
//       console.log(error);
//       alert(error.response?.data || "Operation failed ❌");
//     }
//   };

//   const handleEdit = (lecture) => {
//     setLectureData({
//       title: lecture.title,
//       description: lecture.description,
//       videoUrl: lecture.videoUrl,
//       duration: lecture.duration,
//       lectureOrder: lecture.lectureOrder,
//     });

//     setIsEditing(true);
//     setEditingLectureId(lecture.lectureId);
//   };

//   const handleDelete = async (lectureId) => {
//     const confirmDelete = window.confirm("Delete this lecture?");
//     if (!confirmDelete) return;

//     try {
//       await API.delete(`/admin/lecture/${lectureId}`);
//       alert("Lecture deleted successfully ✅");
//       loadLectures(selectedBatchId);
//     } catch (error) {
//       console.log(error);
//       alert(error.response?.data || "Delete failed ❌");
//     }
//   };

//   return (
//     <div className="admin-lectures-page">
//       <div className="admin-lectures-card">
//         <h2>{isEditing ? "Edit Lecture" : "Add Lecture"}</h2>

//         <form onSubmit={handleSubmit} className="lecture-form">
//           <label>Select Course</label>
//           <select value={selectedCourseId} onChange={handleCourseChange}>
//             <option value="">-- Select Course --</option>
//             {courses.map((course) => (
//               <option key={course.courseId} value={course.courseId}>
//                 {course.courseName}
//               </option>
//             ))}
//           </select>

//           <label>Select Batch</label>
//           <select
//             value={selectedBatchId}
//             onChange={handleBatchChange}
//             disabled={!selectedCourseId}
//           >
//             <option value="">-- Select Batch --</option>
//             {batches.map((batch) => (
//               <option key={batch.batchId} value={batch.batchId}>
//                 {batch.batchName}
//               </option>
//             ))}
//           </select>

//           <label>Lecture Title</label>
//           <input
//             type="text"
//             name="title"
//             value={lectureData.title}
//             onChange={handleChange}
//             placeholder="Enter lecture title"
//             required
//           />

//           <label>Description</label>
//           <textarea
//             name="description"
//             value={lectureData.description}
//             onChange={handleChange}
//             placeholder="Enter lecture description"
//             required
//           />

//           <label>Video URL</label>
//           <input
//             type="text"
//             name="videoUrl"
//             value={lectureData.videoUrl}
//             onChange={handleChange}
//             placeholder="Enter video URL"
//             required
//           />

//           <label>Duration (minutes)</label>
//           <input
//             type="number"
//             name="duration"
//             value={lectureData.duration}
//             onChange={handleChange}
//             placeholder="Enter duration"
//             required
//           />

//           <label>Lecture Order</label>
//           <input
//             type="number"
//             name="lectureOrder"
//             value={lectureData.lectureOrder}
//             onChange={handleChange}
//             placeholder="Enter lecture order"
//             required
//           />

//           <div className="lecture-form-actions">
//             <button type="submit">
//               {isEditing ? "Update Lecture" : "Add Lecture"}
//             </button>

//             {isEditing && (
//               <button type="button" onClick={resetForm} className="cancel-btn">
//                 Cancel
//               </button>
//             )}
//           </div>
//         </form>
//       </div>

//       <div className="lecture-list-card">
//         <h3>Batch Lectures</h3>

//         {lectures.length === 0 ? (
//           <p>No lectures found</p>
//         ) : (
//           <div className="lecture-list">
//             {lectures.map((lecture) => (
//               <div className="lecture-item" key={lecture.lectureId}>
//                 <div className="lecture-info">
//                   <h4>
//                     #{lecture.lectureOrder} - {lecture.title}
//                   </h4>
//                   <p>{lecture.description}</p>
//                   <p>Duration: {lecture.duration} min</p>
//                 </div>

//                 <div className="lecture-actions">
//                   <button onClick={() => handleEdit(lecture)}>Edit</button>
//                   <button
//                     onClick={() => handleDelete(lecture.lectureId)}
//                     className="delete-btn"
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default AdminLectures;

import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminLectures.css";

// =====================
// TOAST HOOK
// =====================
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
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type} ${toast.hiding ? "hide" : ""}`}
        >
          <span className="toast-icon">
            {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => removeToast(toast.id)}>
            ✕
          </button>
          <div className="toast-progress" />
        </div>
      ))}
    </div>
  );

  return { showToast, ToastContainer };
}

// =====================
// CONFIRM DIALOG HOOK
// =====================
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
      <div className="confirm-overlay">
        <div className="confirm-box">
          <div className="confirm-icon">🗑️</div>
          <p className="confirm-message">{dialog.message}</p>
          <div className="confirm-actions">
            <button className="confirm-cancel-btn" onClick={handleCancel}>
              Cancel
            </button>
            <button className="confirm-ok-btn" onClick={handleConfirm}>
              Confirm
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return { showConfirm, ConfirmDialog };
}

// =====================
// MAIN COMPONENT
// =====================
function AdminLectures() {
  const { showToast, ToastContainer } = useToast();
  const { showConfirm, ConfirmDialog } = useConfirm();

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [lectures, setLectures] = useState([]);

  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState(null);

  const [lectureData, setLectureData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    duration: "",
    lectureOrder: "",
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await API.get("/admin/courses");
      setCourses(res.data || []);
    } catch (error) {
      console.log(error);
      showToast("Failed to load courses", "error");
    }
  };

  const loadLectures = async (batchId) => {
    try {
      const res = await API.get(`/admin/batch/${batchId}/lectures`);
      setLectures(res.data || []);
    } catch (error) {
      console.log(error);
      setLectures([]);
    }
  };

  const handleCourseChange = (e) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    setSelectedBatchId("");
    setLectures([]);
    const selectedCourse = courses.find(
      (course) => course.courseId === Number(courseId)
    );
    setBatches(selectedCourse?.batches || []);
  };

  const handleBatchChange = async (e) => {
    const batchId = e.target.value;
    setSelectedBatchId(batchId);
    resetForm();
    if (batchId) {
      loadLectures(batchId);
    }
  };

  const handleChange = (e) => {
    setLectureData({ ...lectureData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setLectureData({
      title: "",
      description: "",
      videoUrl: "",
      duration: "",
      lectureOrder: "",
    });
    setIsEditing(false);
    setEditingLectureId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedBatchId) {
      showToast("Please select a batch first", "error");
      return;
    }

    const payload = {
      title: lectureData.title,
      description: lectureData.description,
      videoUrl: lectureData.videoUrl,
      duration: Number(lectureData.duration),
      lectureOrder: Number(lectureData.lectureOrder),
    };

    try {
      if (isEditing) {
        await API.put(`/admin/lecture/${editingLectureId}`, payload);
        showToast("Lecture updated successfully", "success");
      } else {
        await API.post(`/admin/batch/${selectedBatchId}/lecture`, payload);
        showToast("Lecture added successfully", "success");
      }
      resetForm();
      loadLectures(selectedBatchId);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data || "Operation failed", "error");
    }
  };

  const handleEdit = (lecture) => {
    setLectureData({
      title: lecture.title,
      description: lecture.description,
      videoUrl: lecture.videoUrl,
      duration: lecture.duration,
      lectureOrder: lecture.lectureOrder,
    });
    setIsEditing(true);
    setEditingLectureId(lecture.lectureId);
  };

  const handleDelete = (lectureId) => {
    showConfirm("Are you sure you want to delete this lecture?", async () => {
      try {
        await API.delete(`/admin/lecture/${lectureId}`);
        showToast("Lecture deleted successfully", "success");
        loadLectures(selectedBatchId);
      } catch (error) {
        console.log(error);
        showToast(error.response?.data || "Delete failed", "error");
      }
    });
  };

  return (
    <div className="admin-lectures-page">
      <ToastContainer />
      <ConfirmDialog />

      <div className="admin-lectures-card">
        <h2>{isEditing ? "Edit Lecture" : "Add Lecture"}</h2>

        <form onSubmit={handleSubmit} className="lecture-form">
          <label>Select Course</label>
          <select value={selectedCourseId} onChange={handleCourseChange}>
            <option value="">-- Select Course --</option>
            {courses.map((course) => (
              <option key={course.courseId} value={course.courseId}>
                {course.courseName}
              </option>
            ))}
          </select>

          <label>Select Batch</label>
          <select
            value={selectedBatchId}
            onChange={handleBatchChange}
            disabled={!selectedCourseId}
          >
            <option value="">-- Select Batch --</option>
            {batches.map((batch) => (
              <option key={batch.batchId} value={batch.batchId}>
                {batch.batchName}
              </option>
            ))}
          </select>

          <label>Lecture Title</label>
          <input
            type="text"
            name="title"
            value={lectureData.title}
            onChange={handleChange}
            placeholder="Enter lecture title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={lectureData.description}
            onChange={handleChange}
            placeholder="Enter lecture description"
            required
          />

          <label>Video URL</label>
          <input
            type="text"
            name="videoUrl"
            value={lectureData.videoUrl}
            onChange={handleChange}
            placeholder="Enter video URL"
            required
          />

          <label>Duration (minutes)</label>
          <input
            type="number"
            name="duration"
            value={lectureData.duration}
            onChange={handleChange}
            placeholder="Enter duration"
            required
          />

          <label>Lecture Order</label>
          <input
            type="number"
            name="lectureOrder"
            value={lectureData.lectureOrder}
            onChange={handleChange}
            placeholder="Enter lecture order"
            required
          />

          <div className="lecture-form-actions">
            <button type="submit">
              {isEditing ? "Update Lecture" : "Add Lecture"}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lecture-list-card">
        <h3>Batch Lectures</h3>

        {lectures.length === 0 ? (
          <p>No lectures found</p>
        ) : (
          <div className="lecture-list">
            {lectures.map((lecture) => (
              <div className="lecture-item" key={lecture.lectureId}>
                <div className="lecture-info">
                  <h4>
                    <span className="order-badge">#{lecture.lectureOrder}</span>
                    {lecture.title}
                  </h4>
                  <p>{lecture.description}</p>
                  <p>Duration: {lecture.duration} min</p>
                </div>
                <div className="lecture-actions">
                  <button onClick={() => handleEdit(lecture)}>Edit</button>
                  <button
                    onClick={() => handleDelete(lecture.lectureId)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminLectures;