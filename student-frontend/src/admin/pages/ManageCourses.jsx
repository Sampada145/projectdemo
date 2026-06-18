// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./ManageCourses.css";

// function ManageCourses() {
//   const [editCourse, setEditCourse] = useState(null);
//   const [courses, setCourses] = useState([]);
//   const [teachers, setTeachers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");

//   const emptyNewBatch = {
//     batchName: "",
//     startDate: "",
//     endDate: "",
//     durationInMonths: ""
//   };

//   useEffect(() => {
//     loadCourses();
//     loadTeachers();
//   }, []);

//   const loadCourses = async () => {
//     setLoading(true);
//     try {
//       const res = await API.get("/admin/courses");
//       setCourses(res.data);
//     } catch (err) {
//       console.log(err);
//       alert("Failed to load courses ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadTeachers = async () => {
//     try {
//       const res = await API.get("/admin/teachers");
//       setTeachers(res.data);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   // =========================
//   // COURSE
//   // =========================

//   const deleteCourse = async (id) => {
//     if (window.confirm("Are you sure you want to delete this course?")) {
//       try {
//         await API.delete(`/admin/delete-course/${id}`);
//         await loadCourses();
//         alert("Course deleted successfully ✅");
//       } catch (err) {
//         console.log(err.response?.data);
//         alert("Delete failed ❌");
//       }
//     }
//   };

//   const updateCourse = async () => {
//     try {
//       const payload = {
//         teacherId: Number(editCourse.teacherId),
//         courseName: editCourse.courseName,
//         price: Number(editCourse.price),
//         description: editCourse.description,
//         imageUrl: editCourse.imageUrl
//       };

//       await API.put(`/admin/course/${editCourse.courseId}`, payload);

//       alert("Course Updated ✅");
//       setEditCourse(null);
//       loadCourses();
//     } catch (err) {
//       console.log(err.response?.data);
//       alert("Update failed ❌");
//     }
//   };

//   // =========================
//   // BATCH
//   // =========================

//   const handleBatchChange = (index, field, value) => {
//     const updated = [...editCourse.batches];
//     updated[index][field] =
//       field === "durationInMonths" ? Number(value) : value;

//     setEditCourse({
//       ...editCourse,
//       batches: updated
//     });
//   };

//   const updateBatch = async (batch) => {
//     try {
//       await API.put(`/admin/batch/${batch.batchId}`, {
//         batchName: batch.batchName,
//         startDate: batch.startDate,
//         endDate: batch.endDate,
//         durationInMonths: Number(batch.durationInMonths)
//       });

//       alert("Batch Updated ✅");
//       loadCourses();
//     } catch (err) {
//       console.log(err.response?.data);
//       alert("Batch update failed ❌");
//     }
//   };

//   const deleteBatch = async (batchId) => {
//     if (!window.confirm("Delete this batch?")) return;

//     try {
//       await API.delete(`/admin/batch/${batchId}`);

//       setEditCourse({
//         ...editCourse,
//         batches: editCourse.batches.filter((b) => b.batchId !== batchId)
//       });

//       alert("Batch Deleted ✅");
//       loadCourses();
//     } catch (err) {
//       console.log(err.response?.data);
//       alert("Batch delete failed ❌");
//     }
//   };

//   const addNewBatchRow = () => {
//     setEditCourse({
//       ...editCourse,
//       batches: [...(editCourse.batches || []), { ...emptyNewBatch, isNew: true }]
//     });
//   };

//   const saveNewBatch = async (batch, index) => {
//     try {
//       await API.post("/admin/batch", {
//         courseId: editCourse.courseId,
//         batchName: batch.batchName,
//         startDate: batch.startDate,
//         endDate: batch.endDate,
//         durationInMonths: Number(batch.durationInMonths)
//       });

//       alert("Batch Added ✅");
//       loadCourses();

//       // refresh modal data
//       const res = await API.get("/admin/courses");
//       const updatedCourse = res.data.find(
//         (c) => c.courseId === editCourse.courseId
//       );
//       setEditCourse(updatedCourse);
//     } catch (err) {
//       console.log(err.response?.data);
//       alert("Batch add failed ❌");
//     }
//   };

//   // =========================
//   // SEARCH
//   // =========================

//   const filteredCourses = courses.filter((course) =>
//     course.courseName.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="manage-courses-page">
//       <div className="manage-container">
//         {/* HEADER */}
//         <div className="page-header">
//           <div className="header-content">
//             <div>
//               <h1>Manage Courses</h1>
//               <p>View, edit, and manage all your courses</p>
//             </div>
//           </div>

//           <div className="course-stats">
//             <span className="stat-badge">Total Courses: {courses.length}</span>
//           </div>
//         </div>

//         {/* SEARCH */}
//         <div className="search-section">
//           <div className="search-wrapper">
//             <span className="search-icon">🔍</span>
//             <input
//               type="text"
//               placeholder="Search courses by title..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="search-input"
//             />
//             {searchTerm && <button onClick={() => setSearchTerm("")}>✕</button>}
//           </div>
//         </div>

//         {/* TABLE */}
//         <div className="table-container">
//           {loading ? (
//             <p>Loading...</p>
//           ) : (
//             <table className="courses-table">
//               <thead>
//                 <tr>
//                   <th>Image</th>
//                   <th>Title</th>
//                   <th>Description</th>
//                   <th>Price</th>
//                   <th>Teacher</th>
//                   <th>Batches</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredCourses.map((course) => (
//                   <tr key={course.courseId}>
//                     <td>
//                       <img
//                         src={course.imageUrl}
//                         alt=""
//                         className="course-image"
//                       />
//                     </td>

//                     <td>{course.courseName}</td>

//                     <td>{course.description?.substring(0, 80)}...</td>

//                     <td>₹{course.price}</td>

//                     <td>{course.teacherName || "N/A"}</td>

//                     <td>
//                       {course.batches?.length ? (
//                         course.batches.map((b) => (
//                           <div key={b.batchId} className="batch-pill">
//                             {b.batchName}
//                           </div>
//                         ))
//                       ) : (
//                         "No Batch"
//                       )}
//                     </td>

//                     <td>
//                       <button
//                         onClick={() =>
//                           setEditCourse({
//                             ...course,
//                             teacherId: course.teacherId || ""
//                           })
//                         }
//                         className="edit-btn"
//                       >
//                         Edit
//                       </button>

//                       <button
//                         onClick={() => deleteCourse(course.courseId)}
//                         className="delete-btn"
//                       >
//                         Delete
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>

//         {/* EDIT MODAL */}
//         {editCourse && (
//           <div className="modal-overlay" onClick={() => setEditCourse(null)}>
//             <div
//               className="modal-content"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="modal-header">
//                 <h3>Edit Course</h3>
//                 <button onClick={() => setEditCourse(null)}>✕</button>
//               </div>

//               <div className="modal-body">
//                 {/* Teacher */}
//                 <div className="form-group">
//                   <label>Teacher</label>
//                   <select
//                     value={editCourse.teacherId}
//                     onChange={(e) =>
//                       setEditCourse({
//                         ...editCourse,
//                         teacherId: Number(e.target.value)
//                       })
//                     }
//                   >
//                     <option value="">Select Teacher</option>
//                     {teachers.map((teacher) => (
//                       <option key={teacher.userId} value={teacher.userId}>
//                         {teacher.firstName} {teacher.lastName}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Course */}
//                 <div className="form-group">
//                   <label>Course Title</label>
//                   <input
//                     value={editCourse.courseName}
//                     onChange={(e) =>
//                       setEditCourse({
//                         ...editCourse,
//                         courseName: e.target.value
//                       })
//                     }
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Description</label>
//                   <textarea
//                     value={editCourse.description}
//                     onChange={(e) =>
//                       setEditCourse({
//                         ...editCourse,
//                         description: e.target.value
//                       })
//                     }
//                   />
//                 </div>

//                 <div className="form-row">
//                   <input
//                     type="number"
//                     value={editCourse.price}
//                     onChange={(e) =>
//                       setEditCourse({
//                         ...editCourse,
//                         price: Number(e.target.value)
//                       })
//                     }
//                   />

//                   <input
//                     value={editCourse.imageUrl}
//                     onChange={(e) =>
//                       setEditCourse({
//                         ...editCourse,
//                         imageUrl: e.target.value
//                       })
//                     }
//                   />
//                 </div>

//                 {editCourse.imageUrl && (
//                   <img src={editCourse.imageUrl} alt="" className="preview-img" />
//                 )}

//                 {/* BATCHES */}
//                 <div className="form-group" style={{ marginTop: "20px" }}>
//                   <label>Batches</label>

//                   {editCourse.batches?.map((batch, index) => (
//                     <div key={batch.batchId || index} className="batch-edit-box">
//                       <input
//                         type="text"
//                         placeholder="Batch Name"
//                         value={batch.batchName}
//                         onChange={(e) =>
//                           handleBatchChange(index, "batchName", e.target.value)
//                         }
//                       />

//                       <input
//                         type="date"
//                         value={batch.startDate}
//                         onChange={(e) =>
//                           handleBatchChange(index, "startDate", e.target.value)
//                         }
//                       />

//                       <input
//                         type="date"
//                         value={batch.endDate}
//                         onChange={(e) =>
//                           handleBatchChange(index, "endDate", e.target.value)
//                         }
//                       />

//                       <input
//                         type="number"
//                         placeholder="Months"
//                         value={batch.durationInMonths}
//                         onChange={(e) =>
//                           handleBatchChange(
//                             index,
//                             "durationInMonths",
//                             e.target.value
//                           )
//                         }
//                       />

//                       {batch.isNew ? (
//                         <button
//                           type="button"
//                           className="save-batch-btn"
//                           onClick={() => saveNewBatch(batch, index)}
//                         >
//                           Save
//                         </button>
//                       ) : (
//                         <button
//                           type="button"
//                           className="save-batch-btn"
//                           onClick={() => updateBatch(batch)}
//                         >
//                           Update
//                         </button>
//                       )}

//                       {!batch.isNew && (
//                         <button
//                           type="button"
//                           className="delete-batch-btn"
//                           onClick={() => deleteBatch(batch.batchId)}
//                         >
//                           Delete
//                         </button>
//                       )}
//                     </div>
//                   ))}

//                   <button
//                     type="button"
//                     className="add-batch-btn"
//                     onClick={addNewBatchRow}
//                   >
//                     + Add Batch
//                   </button>
//                 </div>
//               </div>

//               <div className="modal-footer">
//                 <button onClick={updateCourse} className="update-btn">
//                   Update Course
//                 </button>

//                 <button onClick={() => setEditCourse(null)}>Cancel</button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default ManageCourses;




import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./ManageCourses.css";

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
// MAIN COMPONENT
// =====================
function ManageCourses() {
  const { showToast, ToastContainer } = useToast();

  const [editCourse, setEditCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const emptyNewBatch = {
    batchName: "",
    startDate: "",
    endDate: "",
    durationInMonths: ""
  };

  useEffect(() => {
    loadCourses();
    loadTeachers();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/courses");
      setCourses(res.data);
    } catch (err) {
      console.log(err);
      showToast("Failed to load courses", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadTeachers = async () => {
    try {
      const res = await API.get("/admin/teachers");
      setTeachers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const deleteCourse = async (id) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await API.delete(`/admin/delete-course/${id}`);
        await loadCourses();
        showToast("Course deleted successfully", "success");
      } catch (err) {
        console.log(err.response?.data);
        showToast("Delete failed", "error");
      }
    }
  };

  const updateCourse = async () => {
    try {
      const payload = {
        teacherId: Number(editCourse.teacherId),
        courseName: editCourse.courseName,
        price: Number(editCourse.price),
        description: editCourse.description,
        imageUrl: editCourse.imageUrl
      };
      await API.put(`/admin/course/${editCourse.courseId}`, payload);
      showToast("Course updated successfully", "success");
      setEditCourse(null);
      loadCourses();
    } catch (err) {
      console.log(err.response?.data);
      showToast("Update failed", "error");
    }
  };

  const handleBatchChange = (index, field, value) => {
    const updated = [...editCourse.batches];
    updated[index][field] =
      field === "durationInMonths" ? Number(value) : value;
    setEditCourse({ ...editCourse, batches: updated });
  };

  const updateBatch = async (batch) => {
    try {
      await API.put(`/admin/batch/${batch.batchId}`, {
        batchName: batch.batchName,
        startDate: batch.startDate,
        endDate: batch.endDate,
        durationInMonths: Number(batch.durationInMonths)
      });
      showToast("Batch updated successfully", "success");
      loadCourses();
    } catch (err) {
      console.log(err.response?.data);
      showToast("Batch update failed", "error");
    }
  };

  const deleteBatch = async (batchId) => {
    if (!window.confirm("Delete this batch?")) return;
    try {
      await API.delete(`/admin/batch/${batchId}`);
      setEditCourse({
        ...editCourse,
        batches: editCourse.batches.filter((b) => b.batchId !== batchId)
      });
      showToast("Batch deleted", "success");
      loadCourses();
    } catch (err) {
      console.log(err.response?.data);
      showToast("Batch delete failed", "error");
    }
  };

  const addNewBatchRow = () => {
    setEditCourse({
      ...editCourse,
      batches: [...(editCourse.batches || []), { ...emptyNewBatch, isNew: true }]
    });
  };

  const saveNewBatch = async (batch, index) => {
    try {
      await API.post("/admin/batch", {
        courseId: editCourse.courseId,
        batchName: batch.batchName,
        startDate: batch.startDate,
        endDate: batch.endDate,
        durationInMonths: Number(batch.durationInMonths)
      });
      showToast("Batch added successfully", "success");
      loadCourses();
      const res = await API.get("/admin/courses");
      const updatedCourse = res.data.find(
        (c) => c.courseId === editCourse.courseId
      );
      setEditCourse(updatedCourse);
    } catch (err) {
      console.log(err.response?.data);
      showToast("Batch add failed", "error");
    }
  };

  const filteredCourses = courses.filter((course) =>
    course.courseName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="manage-courses-page">
      {/* TOAST PORTAL */}
      <ToastContainer />

      <div className="manage-container">
        {/* HEADER */}
        <div className="page-header">
          <div className="header-content">
            <div>
              <h1>Manage Courses</h1>
              <p>View, edit, and manage all your courses</p>
            </div>
          </div>
          <div className="course-stats">
            <span className="stat-badge">Total Courses: {courses.length}</span>
          </div>
        </div>

        {/* SEARCH */}
        <div className="search-section">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search courses by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && <button onClick={() => setSearchTerm("")}>✕</button>}
          </div>
        </div>

        {/* TABLE */}
        <div className="table-container">
          {loading ? (
            <p>Loading...</p>
          ) : (
            <table className="courses-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Teacher</th>
                  <th>Batches</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.courseId}>
                    <td>
                      <img src={course.imageUrl} alt="" className="course-image" />
                    </td>
                    <td>{course.courseName}</td>
                    <td>{course.description?.substring(0, 80)}...</td>
                    <td>₹{course.price}</td>
                    <td>{course.teacherName || "N/A"}</td>
                    <td>
                      {course.batches?.length
                        ? course.batches.map((b) => (
                            <div key={b.batchId} className="batch-pill">
                              {b.batchName}
                            </div>
                          ))
                        : "No Batch"}
                    </td>
                    <td>
                      <button
                        onClick={() =>
                          setEditCourse({ ...course, teacherId: course.teacherId || "" })
                        }
                        className="edit-btn"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCourse(course.courseId)}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* EDIT MODAL */}
        {editCourse && (
          <div className="modal-overlay" onClick={() => setEditCourse(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Edit Course</h3>
                <button onClick={() => setEditCourse(null)}>✕</button>
              </div>

              <div className="modal-body">
                <div className="form-group">
                  <label>Teacher</label>
                  <select
                    value={editCourse.teacherId}
                    onChange={(e) =>
                      setEditCourse({ ...editCourse, teacherId: Number(e.target.value) })
                    }
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.userId} value={teacher.userId}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Course Title</label>
                  <input
                    value={editCourse.courseName}
                    onChange={(e) =>
                      setEditCourse({ ...editCourse, courseName: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={editCourse.description}
                    onChange={(e) =>
                      setEditCourse({ ...editCourse, description: e.target.value })
                    }
                  />
                </div>

                <div className="form-row">
                  <input
                    type="number"
                    value={editCourse.price}
                    onChange={(e) =>
                      setEditCourse({ ...editCourse, price: Number(e.target.value) })
                    }
                  />
                  <input
                    value={editCourse.imageUrl}
                    onChange={(e) =>
                      setEditCourse({ ...editCourse, imageUrl: e.target.value })
                    }
                  />
                </div>

                {editCourse.imageUrl && (
                  <img src={editCourse.imageUrl} alt="" className="preview-img" />
                )}

                <div className="form-group" style={{ marginTop: "20px" }}>
                  <label>Batches</label>
                  {editCourse.batches?.map((batch, index) => (
                    <div key={batch.batchId || index} className="batch-edit-box">
                      <input
                        type="text"
                        placeholder="Batch Name"
                        value={batch.batchName}
                        onChange={(e) => handleBatchChange(index, "batchName", e.target.value)}
                      />
                      <input
                        type="date"
                        value={batch.startDate}
                        onChange={(e) => handleBatchChange(index, "startDate", e.target.value)}
                      />
                      <input
                        type="date"
                        value={batch.endDate}
                        onChange={(e) => handleBatchChange(index, "endDate", e.target.value)}
                      />
                      <input
                        type="number"
                        placeholder="Months"
                        value={batch.durationInMonths}
                        onChange={(e) => handleBatchChange(index, "durationInMonths", e.target.value)}
                      />
                      {batch.isNew ? (
                        <button type="button" className="save-batch-btn" onClick={() => saveNewBatch(batch, index)}>
                          Save
                        </button>
                      ) : (
                        <button type="button" className="save-batch-btn" onClick={() => updateBatch(batch)}>
                          Update
                        </button>
                      )}
                      {!batch.isNew && (
                        <button type="button" className="delete-batch-btn" onClick={() => deleteBatch(batch.batchId)}>
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="add-batch-btn" onClick={addNewBatchRow}>
                    + Add Batch
                  </button>
                </div>
              </div>

              <div className="modal-footer">
                <button onClick={updateCourse} className="update-btn">
                  Update Course
                </button>
                <button onClick={() => setEditCourse(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageCourses;