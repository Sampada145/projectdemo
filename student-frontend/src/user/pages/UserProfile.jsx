// // src/pages/student/UserProfile.jsx
// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./UserProfile.css";

// function UserProfile() {
//   const [user, setUser] = useState({});
//   const [editMode, setEditMode] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//   });

//   const [file, setFile] = useState(null);

//   // ✅ GET PROFILE
//   const loadProfile = async () => {
//     try {
//       setLoading(true);
//       const res = await API.get("/student/profile");
//       setUser(res.data);

//       setForm({
//         firstName: res.data.firstName || "",
//         lastName: res.data.lastName || "",
//       });
//     } catch (error) {
//       console.log(error);
//       alert("Failed to load profile ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadProfile();
//   }, []);

//   // ✅ UPDATE PROFILE
//   const handleUpdate = async () => {
//     try {
//       setLoading(true);

//       const res = await API.put("/student/update-profile", form);

//       setUser(res.data);
//       setEditMode(false);
//       alert("Profile Updated ✅");
//     } catch (error) {
//       console.log(error);
//       alert(error.response?.data || "Profile update failed ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ FILE UPLOAD
//   const handleFileUpload = async () => {
//     if (!file) {
//       alert("Select file first ❗");
//       return;
//     }

//     try {
//       setLoading(true);

//       const formData = new FormData();
//       formData.append("file", file);

//       const res = await API.post("/student/upload-image-file", formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       setUser(res.data);
//       setFile(null);
//       alert("Image Uploaded ✅");
//     } catch (error) {
//       console.log(error);
//       alert(error.response?.data || "Image upload failed ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="profile-container">
//       <h2>User Profile</h2>

//       <div className={`profile-card ${loading ? "loading" : ""}`}>
//         {/* PROFILE IMAGE */}
//         <img
//           src={user.imageUrl || "https://via.placeholder.com/140"}
//           alt="profile"
//           className="profile-img"
//         />

//         {/* EDIT MODE */}
//         {editMode ? (
//           <>
//             <input
//               type="text"
//               value={form.firstName}
//               onChange={(e) =>
//                 setForm({ ...form, firstName: e.target.value })
//               }
//               placeholder="First Name"
//             />

//             <input
//               type="text"
//               value={form.lastName}
//               onChange={(e) =>
//                 setForm({ ...form, lastName: e.target.value })
//               }
//               placeholder="Last Name"
//             />

//             <div className="btn-group">
//               <button onClick={handleUpdate} disabled={loading}>
//                 Save ✅
//               </button>
//               <button
//                 className="cancel-btn"
//                 onClick={() => setEditMode(false)}
//                 disabled={loading}
//               >
//                 Cancel ❌
//               </button>
//             </div>
//           </>
//         ) : (
//           <>
//             <p>
//               <strong>Name:</strong> {user.firstName} {user.lastName}
//             </p>
//             <p>
//               <strong>Email:</strong> {user.email}
//             </p>

//             <button onClick={() => setEditMode(true)} disabled={loading}>
//               Edit Profile ✏️
//             </button>
//           </>
//         )}

//         {/* FILE UPLOAD */}
//         <div className="upload-box">
//           <h4>Upload Profile Image</h4>

//           <input
//             type="file"
//             onChange={(e) => setFile(e.target.files[0])}
//           />

//           <button onClick={handleFileUpload} disabled={loading}>
//             Upload File 📤
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default UserProfile;

// src/pages/student/UserProfile.jsx
import React, { useEffect, useState, useCallback } from "react";
import API from "../../services/api";
import "./UserProfile.css";

/* ─── Toast System ─────────────────────────────────────────── */
let toastId = 0;

function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`} onClick={() => removeToast(t.id)}>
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
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, showToast, removeToast };
}

/* ─── Main Component ───────────────────────────────────────── */
function UserProfile() {
  const [user, setUser] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "" });
  const [file, setFile] = useState(null);

  const { toasts, showToast, removeToast } = useToast();

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/student/profile");
      setUser(res.data);
      setForm({
        firstName: res.data.firstName || "",
        lastName: res.data.lastName || "",
      });
    } catch (error) {
      console.log(error);
      showToast("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const res = await API.put("/student/update-profile", form);
      setUser(res.data);
      setEditMode(false);
      showToast("Profile updated successfully", "success");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data || "Profile update failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!file) {
      showToast("Please select a file first", "warning");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post("/student/upload-image-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUser(res.data);
      setFile(null);
      showToast("Image uploaded successfully", "success");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data || "Image upload failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <h2>User Profile</h2>

      <div className={`profile-card ${loading ? "loading" : ""}`}>
        <img
          src={user.imageUrl || "https://via.placeholder.com/140"}
          alt="profile"
          className="profile-img"
        />

        {editMode ? (
          <>
            <input
              type="text"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              placeholder="First Name"
            />
            <input
              type="text"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              placeholder="Last Name"
            />
            <div className="btn-group">
              <button onClick={handleUpdate} disabled={loading}>Save ✅</button>
              <button className="cancel-btn" onClick={() => setEditMode(false)} disabled={loading}>
                Cancel ❌
              </button>
            </div>
          </>
        ) : (
          <>
            <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <button onClick={() => setEditMode(true)} disabled={loading}>Edit Profile ✏️</button>
          </>
        )}

        <div className="upload-box">
          <h4>Upload Profile Image</h4>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button onClick={handleFileUpload} disabled={loading}>Upload File 📤</button>
        </div>
      </div>
    </div>
  );
}

export default UserProfile;