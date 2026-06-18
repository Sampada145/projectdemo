// // src/pages/admin/ManageTeachers.jsx
// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./ManageTeachers.css";

// function ManageTeachers() {
//   const [teachers, setTeachers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [creating, setCreating] = useState(false);

//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//   });

//   useEffect(() => {
//     loadTeachers();
//   }, []);

//   const handleChange = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const loadTeachers = async () => {
//     setLoading(true);
//     try {
//       const res = await API.get("/admin/teachers");
//       setTeachers(res.data || []);
//     } catch (err) {
//       console.log(err.response?.data || err.message);
//       alert("Failed to load teachers ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const createTeacher = async () => {
//     if (
//       !form.firstName.trim() ||
//       !form.lastName.trim() ||
//       !form.email.trim() ||
//       !form.password.trim()
//     ) {
//       alert("All fields are required ❌");
//       return;
//     }

//     try {
//       setCreating(true);

//       await API.post("/admin/create-teacher", form);

//       alert("Teacher created successfully ✅");

//       setForm({
//         firstName: "",
//         lastName: "",
//         email: "",
//         password: "",
//       });

//       loadTeachers();
//     } catch (err) {
//       console.log(err.response?.data || err.message);
//       alert(err.response?.data || "Error creating teacher ❌");
//     } finally {
//       setCreating(false);
//     }
//   };

//   return (
//     <div className="manage-teachers-page">
//       <div className="teachers-container">
//         {/* Create Teacher Form */}
//         <div className="create-teacher-card">
//           <div className="teachers-header">
//             <h2>Create Teacher</h2>
//           </div>

//           <div className="teacher-form-grid">
//             <input
//               type="text"
//               name="firstName"
//               placeholder="First Name"
//               value={form.firstName}
//               onChange={handleChange}
//             />

//             <input
//               type="text"
//               name="lastName"
//               placeholder="Last Name"
//               value={form.lastName}
//               onChange={handleChange}
//             />

//             <input
//               type="email"
//               name="email"
//               placeholder="Email"
//               value={form.email}
//               onChange={handleChange}
//             />

//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={form.password}
//               onChange={handleChange}
//             />
//           </div>

//           <button
//             className="create-btn"
//             onClick={createTeacher}
//             disabled={creating}
//           >
//             {creating ? "Creating..." : "Create Teacher"}
//           </button>
//         </div>

//         {/* Teacher List */}
//         <div className="teacher-list-card">
//           <div className="teachers-header">
//             <h2>All Teachers</h2>
//             <span className="teacher-count">Total: {teachers.length}</span>
//           </div>

//           {loading ? (
//             <div className="loading-message">Loading teachers...</div>
//           ) : teachers.length === 0 ? (
//             <div className="empty-message">No teachers found ❌</div>
//           ) : (
//             <table className="teachers-table">
//               <thead>
//                 <tr>
//                   <th>ID</th>
//                   <th>Name</th>
//                   <th>Email</th>
//                   <th>Status</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {teachers.map((teacher) => (
//                   <tr key={teacher.userId}>
//                     <td>{teacher.userId}</td>
//                     <td>
//                       {teacher.firstName} {teacher.lastName}
//                     </td>
//                     <td>{teacher.email}</td>
//                     <td>
//                       <span
//                         className={`status-badge ${
//                           teacher.active ? "active" : "inactive"
//                         }`}
//                       >
//                         {teacher.active ? "Active" : "Inactive"}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ManageTeachers;

// src/pages/admin/ManageTeachers.jsx
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./ManageTeachers.css";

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
          <div className="confirm-icon">🤔</div>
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
function ManageTeachers() {
  const { showToast, ToastContainer } = useToast();
  const { showConfirm, ConfirmDialog } = useConfirm();

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/teachers");
      setTeachers(res.data || []);
    } catch (err) {
      console.log(err.response?.data || err.message);
      showToast("Failed to load teachers", "error");
    } finally {
      setLoading(false);
    }
  };

  const createTeacher = () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.password.trim()
    ) {
      showToast("All fields are required", "error");
      return;
    }

    showConfirm(
      `Create teacher account for ${form.firstName} ${form.lastName}?`,
      async () => {
        try {
          setCreating(true);
          await API.post("/admin/create-teacher", form);
          showToast("Teacher created successfully", "success");
          setForm({ firstName: "", lastName: "", email: "", password: "" });
          loadTeachers();
        } catch (err) {
          console.log(err.response?.data || err.message);
          showToast(err.response?.data || "Error creating teacher", "error");
        } finally {
          setCreating(false);
        }
      }
    );
  };

  return (
    <div className="manage-teachers-page">
      <ToastContainer />
      <ConfirmDialog />

      <div className="teachers-container">
        {/* Create Teacher Form */}
        <div className="create-teacher-card">
          <div className="teachers-header">
            <h2>Create Teacher</h2>
          </div>

          <div className="teacher-form-grid">
            <input
              type="text"
              name="firstName"
              placeholder="First Name"
              value={form.firstName}
              onChange={handleChange}
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={form.lastName}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <button
            className="create-btn"
            onClick={createTeacher}
            disabled={creating}
          >
            {creating ? "Creating..." : "Create Teacher"}
          </button>
        </div>

        {/* Teacher List */}
        <div className="teacher-list-card">
          <div className="teachers-header">
            <h2>All Teachers</h2>
            <span className="teacher-count">Total: {teachers.length}</span>
          </div>

          {loading ? (
            <div className="loading-message">
              <div className="spinner"></div>
              <p>Loading teachers...</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="empty-message">No teachers found</div>
          ) : (
            <table className="teachers-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher.userId}>
                    <td data-label="ID">{teacher.userId}</td>
                    <td data-label="Name">
                      {teacher.firstName} {teacher.lastName}
                    </td>
                    <td data-label="Email">{teacher.email}</td>
                    <td data-label="Status">
                      <span
                        className={`status-badge ${
                          teacher.active ? "active" : "inactive"
                        }`}
                      >
                        {teacher.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageTeachers;