// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./AddCourse.css";

// function AddCourse() {
//   const [teachers, setTeachers] = useState([]);

//   const [course, setCourse] = useState({
//     teacherId: "",
//     courseName: "",
//     description: "",
//     price: "",
//     imageUrl: "",
//     batches: [
//       {
//         batchName: "",
//         startDate: "",
//         endDate: "",
//         durationInMonths: "",
//       },
//     ],
//   });

//   const [loading, setLoading] = useState(false);
//   const [imagePreview, setImagePreview] = useState("");
//   const [errors, setErrors] = useState({});

//   useEffect(() => {
//     loadTeachers();
//   }, []);

//   const loadTeachers = async () => {
//     try {
//       const res = await API.get("/admin/teachers");
//       setTeachers(res.data);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   // ✅ Handle Input Change
//   const change = (e) => {
//     const { name, value } = e.target;

//     setCourse({
//       ...course,
//       [name]: name === "price" || name === "teacherId" ? Number(value) : value,
//     });

//     if (errors[name]) {
//       setErrors({ ...errors, [name]: "" });
//     }

//     if (name === "imageUrl") {
//       setImagePreview(value);
//     }
//   };

//   // ✅ Batch Change
//   const handleBatchChange = (index, e) => {
//     const { name, value } = e.target;

//     const updatedBatches = [...course.batches];
//     updatedBatches[index][name] =
//       name === "durationInMonths" ? Number(value) : value;

//     setCourse({
//       ...course,
//       batches: updatedBatches,
//     });
//   };

//   // ✅ Add Batch
//   const addBatch = () => {
//     setCourse({
//       ...course,
//       batches: [
//         ...course.batches,
//         {
//           batchName: "",
//           startDate: "",
//           endDate: "",
//           durationInMonths: "",
//         },
//       ],
//     });
//   };

//   // ✅ Remove Batch
//   const removeBatch = (index) => {
//     const updatedBatches = course.batches.filter((_, i) => i !== index);
//     setCourse({
//       ...course,
//       batches: updatedBatches,
//     });
//   };

//   // ✅ Validation
//   const validateForm = () => {
//     const newErrors = {};

//     if (!course.teacherId) newErrors.teacherId = "Teacher is required";
//     if (!course.courseName.trim()) newErrors.courseName = "Course title is required";
//     if (!course.description.trim()) newErrors.description = "Course description is required";
//     if (!course.price || course.price <= 0) newErrors.price = "Valid price is required";
//     if (!course.imageUrl.trim()) newErrors.imageUrl = "Image URL is required";

//     if (!course.batches.length) {
//       newErrors.batches = "At least one batch is required";
//     } else {
//       course.batches.forEach((batch, index) => {
//         if (!batch.batchName.trim()) newErrors[`batchName_${index}`] = "Batch name required";
//         if (!batch.startDate) newErrors[`startDate_${index}`] = "Start date required";
//         if (!batch.endDate) newErrors[`endDate_${index}`] = "End date required";

//         if (
//           batch.startDate &&
//           batch.endDate &&
//           batch.endDate < batch.startDate
//         ) {
//           newErrors[`endDate_${index}`] = "End date must be after start date";
//         }

//         if (!batch.durationInMonths || batch.durationInMonths <= 0) {
//           newErrors[`durationInMonths_${index}`] = "Valid duration required";
//         }
//       });
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // ✅ Submit
//   const addCourse = async (e) => {
//     e.preventDefault();
// console.log("COURSE PAYLOAD => ", course);
//     if (!validateForm()) return;

//     setLoading(true);

//     try {
//       await API.post("/admin/course", course);
//       alert("Course Added Successfully ✅");

//       setCourse({
//         teacherId: "",
//         courseName: "",
//         description: "",
//         price: "",
//         imageUrl: "",
//         batches: [
//           {
//             batchName: "",
//             startDate: "",
//             endDate: "",
//             durationInMonths: "",
//           },
//         ],
//       });

//       setImagePreview("");
//       setErrors({});
//     } catch (err) {
//       console.log(err);
//       alert(err.response?.data || "Error adding course ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="add-course-page">
//       <div className="add-course-container">
//         <div className="page-header">
//           <h1>Add New Course</h1>
//         </div>

//         <div className="main-content">
//           {/* FORM */}
//           <div className="form-section">
//             <form onSubmit={addCourse} className="course-form">
//               {/* Teacher */}
//               <div className="form-group">
//                 <label>
//                   Teacher <span className="required">*</span>
//                 </label>
//                 <select
//                   name="teacherId"
//                   value={course.teacherId}
//                   onChange={change}
//                   className={errors.teacherId ? "error" : ""}
//                 >
//                   <option value="">Select Teacher</option>
//                   {teachers.map((teacher) => (
//                     <option key={teacher.userId} value={teacher.userId}>
//                       {teacher.firstName} {teacher.lastName}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.teacherId && (
//                   <span className="error-message">{errors.teacherId}</span>
//                 )}
//               </div>

//               {/* Course Name */}
//               <div className="form-group">
//                 <label>
//                   Course Title <span className="required">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   name="courseName"
//                   value={course.courseName}
//                   onChange={change}
//                   className={errors.courseName ? "error" : ""}
//                 />
//                 {errors.courseName && (
//                   <span className="error-message">{errors.courseName}</span>
//                 )}
//               </div>

//               {/* Description */}
//               <div className="form-group">
//                 <label>
//                   Description <span className="required">*</span>
//                 </label>
//                 <textarea
//                   name="description"
//                   value={course.description}
//                   onChange={change}
//                   className={errors.description ? "error" : ""}
//                 />
//                 {errors.description && (
//                   <span className="error-message">{errors.description}</span>
//                 )}
//               </div>

//               {/* Price + Image */}
//               <div className="form-row">
//                 <div className="form-group">
//                   <label>
//                     Price <span className="required">*</span>
//                   </label>
//                   <input
//                     type="number"
//                     name="price"
//                     value={course.price}
//                     onChange={change}
//                     className={errors.price ? "error" : ""}
//                   />
//                   {errors.price && (
//                     <span className="error-message">{errors.price}</span>
//                   )}
//                 </div>

//                 <div className="form-group">
//                   <label>
//                     Image URL <span className="required">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="imageUrl"
//                     value={course.imageUrl}
//                     onChange={change}
//                     className={errors.imageUrl ? "error" : ""}
//                   />
//                   {errors.imageUrl && (
//                     <span className="error-message">{errors.imageUrl}</span>
//                   )}
//                 </div>
//               </div>

//               {/* Batches */}
//               <div className="form-group">
//                 <label>
//                   Batches <span className="required">*</span>
//                 </label>

//                 {course.batches.map((batch, index) => (
//                   <div key={index} className="batch-box">
//                     <input
//                       type="text"
//                       name="batchName"
//                       placeholder="Batch Name"
//                       value={batch.batchName}
//                       onChange={(e) => handleBatchChange(index, e)}
//                     />
//                     {errors[`batchName_${index}`] && (
//                       <span className="error-message">
//                         {errors[`batchName_${index}`]}
//                       </span>
//                     )}

//                     <input
//                       type="date"
//                       name="startDate"
//                       value={batch.startDate}
//                       onChange={(e) => handleBatchChange(index, e)}
//                     />
//                     {errors[`startDate_${index}`] && (
//                       <span className="error-message">
//                         {errors[`startDate_${index}`]}
//                       </span>
//                     )}

//                     <input
//                       type="date"
//                       name="endDate"
//                       value={batch.endDate}
//                       onChange={(e) => handleBatchChange(index, e)}
//                     />
//                     {errors[`endDate_${index}`] && (
//                       <span className="error-message">
//                         {errors[`endDate_${index}`]}
//                       </span>
//                     )}

//                     <input
//                       type="number"
//                       name="durationInMonths"
//                       placeholder="Duration (Months)"
//                       value={batch.durationInMonths}
//                       onChange={(e) => handleBatchChange(index, e)}
//                     />
//                     {errors[`durationInMonths_${index}`] && (
//                       <span className="error-message">
//                         {errors[`durationInMonths_${index}`]}
//                       </span>
//                     )}

//                     {course.batches.length > 1 && (
//                       <button
//                         type="button"
//                         className="remove-batch-btn"
//                         onClick={() => removeBatch(index)}
//                       >
//                         Remove
//                       </button>
//                     )}
//                   </div>
//                 ))}

//                 <button
//                   type="button"
//                   className="add-batch-btn"
//                   onClick={addBatch}
//                 >
//                   + Add Batch
//                 </button>
//               </div>

//               {/* Buttons */}
//               <div className="form-actions">
//                 <button type="submit" disabled={loading}>
//                   {loading ? "Adding..." : "Add Course"}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => {
//                     setCourse({
//                       teacherId: "",
//                       courseName: "",
//                       description: "",
//                       price: "",
//                       imageUrl: "",
//                       batches: [
//                         {
//                           batchName: "",
//                           startDate: "",
//                           endDate: "",
//                           durationInMonths: "",
//                         },
//                       ],
//                     });
//                     setImagePreview("");
//                     setErrors({});
//                   }}
//                 >
//                   Reset
//                 </button>
//               </div>
//             </form>
//           </div>

//           {/* Preview */}
//           <div className="preview-section">
//             <h3>Preview</h3>

//             {imagePreview && (
//               <img src={imagePreview} alt="preview" width="100%" />
//             )}

//             <h4>{course.courseName}</h4>
//             <p>{course.description}</p>
//             <p>₹{course.price}</p>

//             {course.batches.map((batch, index) => (
//               <div key={index} style={{ marginTop: "10px" }}>
//                 <strong>{batch.batchName}</strong>
//                 <p>
//                   {batch.startDate} → {batch.endDate}
//                 </p>
//                 <p>{batch.durationInMonths} Months</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default AddCourse;




import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AddCourse.css";

// ── Toast Notification (Top-Right) ───────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => onClose(), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <>
      <style>{`
        @keyframes toastSlideInRight {
          from { opacity: 0; transform: translateX(80px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .toast-popup {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 12px 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.13);
          min-width: 220px;
          max-width: 320px;
          animation: toastSlideInRight 0.3s ease;
        }
        .toast-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .toast-msg {
          font-size: 14px;
          font-weight: 500;
          color: #111827;
          flex: 1;
          line-height: 1.4;
        }
        .toast-close {
          background: none !important;
          border: none !important;
          cursor: pointer;
          padding: 0 !important;
          display: flex;
          align-items: center;
          flex-shrink: 0;
          width: auto !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          transform: none !important;
        }
        .toast-close:hover {
          background: none !important;
          transform: none !important;
        }
        @media (max-width: 480px) {
          .toast-popup {
            top: 12px;
            right: 12px;
            left: 12px;
            max-width: unset;
          }
        }
      `}</style>

      <div className="toast-popup">
        {/* Icon circle */}
        <div
          className="toast-icon"
          style={{ background: isSuccess ? "#7c3aed" : "#fee2e2" }}
        >
          {isSuccess ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M2.5 7L5.5 10L11.5 4"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M4 4L10 10M10 4L4 10"
                stroke="#ef4444"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        {/* Message */}
        <span className="toast-msg">{message}</span>

        {/* Close ✕ */}
        <button className="toast-close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="#9ca3af"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </>
  );
}

// ── AddCourse Component ───────────────────────────────────────────────────────
function AddCourse() {
  const [teachers, setTeachers] = useState([]);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = () => setToast({ message: "", type: "success" });

  const [course, setCourse] = useState({
    teacherId: "",
    courseName: "",
    description: "",
    price: "",
    imageUrl: "",
    batches: [
      {
        batchName: "",
        startDate: "",
        endDate: "",
        durationInMonths: "",
      },
    ],
  });

  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      const res = await API.get("/admin/teachers");
      setTeachers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const change = (e) => {
    const { name, value } = e.target;
    setCourse({
      ...course,
      [name]: name === "price" || name === "teacherId" ? Number(value) : value,
    });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
    if (name === "imageUrl") setImagePreview(value);
  };

  const handleBatchChange = (index, e) => {
    const { name, value } = e.target;
    const updatedBatches = [...course.batches];
    updatedBatches[index][name] =
      name === "durationInMonths" ? Number(value) : value;
    setCourse({ ...course, batches: updatedBatches });
  };

  const addBatch = () => {
    setCourse({
      ...course,
      batches: [
        ...course.batches,
        { batchName: "", startDate: "", endDate: "", durationInMonths: "" },
      ],
    });
  };

  const removeBatch = (index) => {
    const updatedBatches = course.batches.filter((_, i) => i !== index);
    setCourse({ ...course, batches: updatedBatches });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!course.teacherId) newErrors.teacherId = "Teacher is required";
    if (!course.courseName.trim()) newErrors.courseName = "Course title is required";
    if (!course.description.trim()) newErrors.description = "Course description is required";
    if (!course.price || course.price <= 0) newErrors.price = "Valid price is required";
    if (!course.imageUrl.trim()) newErrors.imageUrl = "Image URL is required";

    if (!course.batches.length) {
      newErrors.batches = "At least one batch is required";
    } else {
      course.batches.forEach((batch, index) => {
        if (!batch.batchName.trim()) newErrors[`batchName_${index}`] = "Batch name required";
        if (!batch.startDate) newErrors[`startDate_${index}`] = "Start date required";
        if (!batch.endDate) newErrors[`endDate_${index}`] = "End date required";
        if (batch.startDate && batch.endDate && batch.endDate < batch.startDate)
          newErrors[`endDate_${index}`] = "End date must be after start date";
        if (!batch.durationInMonths || batch.durationInMonths <= 0)
          newErrors[`durationInMonths_${index}`] = "Valid duration required";
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setCourse({
      teacherId: "",
      courseName: "",
      description: "",
      price: "",
      imageUrl: "",
      batches: [{ batchName: "", startDate: "", endDate: "", durationInMonths: "" }],
    });
    setImagePreview("");
    setErrors({});
  };

  const addCourse = async (e) => {
    e.preventDefault();
    console.log("COURSE PAYLOAD => ", course);
    if (!validateForm()) return;

    setLoading(true);
    try {
      await API.post("/admin/course", course);
      showToast("Course Added Successfully ✅", "success");
      resetForm();
    } catch (err) {
      console.log(err);
      showToast(err.response?.data || "Error adding course", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-course-page">
      {/* ── Toast top-right ── */}
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />

      <div className="add-course-container">
        <div className="page-header">
          <h1>Add New Course</h1>
        </div>

        <div className="main-content">
          {/* FORM */}
          <div className="form-section">
            <form onSubmit={addCourse} className="course-form">
              {/* Teacher */}
              <div className="form-group">
                <label>Teacher <span className="required">*</span></label>
                <select
                  name="teacherId"
                  value={course.teacherId}
                  onChange={change}
                  className={errors.teacherId ? "error" : ""}
                >
                  <option value="">Select Teacher</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.userId} value={teacher.userId}>
                      {teacher.firstName} {teacher.lastName}
                    </option>
                  ))}
                </select>
                {errors.teacherId && <span className="error-message">{errors.teacherId}</span>}
              </div>

              {/* Course Name */}
              <div className="form-group">
                <label>Course Title <span className="required">*</span></label>
                <input
                  type="text"
                  name="courseName"
                  value={course.courseName}
                  onChange={change}
                  className={errors.courseName ? "error" : ""}
                />
                {errors.courseName && <span className="error-message">{errors.courseName}</span>}
              </div>

              {/* Description */}
              <div className="form-group">
                <label>Description <span className="required">*</span></label>
                <textarea
                  name="description"
                  value={course.description}
                  onChange={change}
                  className={errors.description ? "error" : ""}
                />
                {errors.description && <span className="error-message">{errors.description}</span>}
              </div>

              {/* Price + Image */}
              <div className="form-row">
                <div className="form-group">
                  <label>Price <span className="required">*</span></label>
                  <input
                    type="number"
                    name="price"
                    value={course.price}
                    onChange={change}
                    className={errors.price ? "error" : ""}
                  />
                  {errors.price && <span className="error-message">{errors.price}</span>}
                </div>

                <div className="form-group">
                  <label>Image URL <span className="required">*</span></label>
                  <input
                    type="text"
                    name="imageUrl"
                    value={course.imageUrl}
                    onChange={change}
                    className={errors.imageUrl ? "error" : ""}
                  />
                  {errors.imageUrl && <span className="error-message">{errors.imageUrl}</span>}
                </div>
              </div>

              {/* Batches */}
              <div className="form-group">
                <label>Batches <span className="required">*</span></label>

                {course.batches.map((batch, index) => (
                  <div key={index} className="batch-box">
                    <input
                      type="text"
                      name="batchName"
                      placeholder="Batch Name"
                      value={batch.batchName}
                      onChange={(e) => handleBatchChange(index, e)}
                    />
                    {errors[`batchName_${index}`] && (
                      <span className="error-message">{errors[`batchName_${index}`]}</span>
                    )}

                    <input
                      type="date"
                      name="startDate"
                      value={batch.startDate}
                      onChange={(e) => handleBatchChange(index, e)}
                    />
                    {errors[`startDate_${index}`] && (
                      <span className="error-message">{errors[`startDate_${index}`]}</span>
                    )}

                    <input
                      type="date"
                      name="endDate"
                      value={batch.endDate}
                      onChange={(e) => handleBatchChange(index, e)}
                    />
                    {errors[`endDate_${index}`] && (
                      <span className="error-message">{errors[`endDate_${index}`]}</span>
                    )}

                    <input
                      type="number"
                      name="durationInMonths"
                      placeholder="Duration (Months)"
                      value={batch.durationInMonths}
                      onChange={(e) => handleBatchChange(index, e)}
                    />
                    {errors[`durationInMonths_${index}`] && (
                      <span className="error-message">{errors[`durationInMonths_${index}`]}</span>
                    )}

                    {course.batches.length > 1 && (
                      <button
                        type="button"
                        className="remove-batch-btn"
                        onClick={() => removeBatch(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}

                <button type="button" className="add-batch-btn" onClick={addBatch}>
                  + Add Batch
                </button>
              </div>

              {/* Buttons */}
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? "Adding..." : "Add Course"}
                </button>
                <button type="button" onClick={resetForm}>
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Preview */}
          <div className="preview-section">
            <h3>Preview</h3>
            {imagePreview && <img src={imagePreview} alt="preview" width="100%" />}
            <h4>{course.courseName}</h4>
            <p>{course.description}</p>
            <p>₹{course.price}</p>
            {course.batches.map((batch, index) => (
              <div key={index} style={{ marginTop: "10px" }}>
                <strong>{batch.batchName}</strong>
                <p>{batch.startDate} → {batch.endDate}</p>
                <p>{batch.durationInMonths} Months</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddCourse;