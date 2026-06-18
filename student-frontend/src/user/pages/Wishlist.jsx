// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./Courses.css";

// function Wishlist() {
//   const [wishlist, setWishlist] = useState([]);
//   const [selectedBatches, setSelectedBatches] = useState({});

//   useEffect(() => {
//     loadWishlist();
//   }, []);

//   const loadWishlist = async () => {
//     try {
//       const res = await API.get("/student/wishlist");
//       setWishlist(res.data);

//       const defaults = {};
//       res.data.forEach((item) => {
//         if (item.batches && item.batches.length > 0) {
//           defaults[item.wishlistId] = item.batches[0].batchId;
//         }
//       });
//       setSelectedBatches(defaults);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const moveToCart = async (wishlistId) => {
//     try {
//       const batchId = selectedBatches[wishlistId];

//       if (!batchId) {
//         alert("Please select batch first ❌");
//         return;
//       }

//       await API.post(`/student/move-to-cart/${wishlistId}?batchId=${batchId}`);
//       alert("Moved to cart 🛒");
//       loadWishlist();
//     } catch (error) {
//       alert(error.response?.data || "Error ❌");
//     }
//   };

//   const removeFromWishlist = async (id) => {
//     try {
//       await API.delete(`/student/remove-from-wishlist/${id}`);
//       alert("Removed from wishlist");
//       loadWishlist();
//     } catch (error) {
//       alert(error.response?.data || "Error ❌");
//     }
//   };

//   return (
//     <div className="courses-wrapper">
//       <h2 className="title">My Wishlist ❤️</h2>

//       <div className="courses-grid">
//         {wishlist.length > 0 ? (
//           wishlist.map((c) => {
//             const selectedBatch = c.batches?.find(
//               (b) => b.batchId === selectedBatches[c.wishlistId]
//             );

//             return (
//               <div className="course-card" key={c.wishlistId}>
//                 <div className="image-box">
//                   <img
//                     src={c.imageUrl}
//                     alt="course"
//                     style={{
//                       width: "120px",
//                       height: "120px",
//                       objectFit: "contain",
//                     }}
//                   />
//                 </div>

//                 <div className="course-body">
//                   <h3>{c.courseName}</h3>
//                   <p className="teacher">👨‍🏫 {c.teacherName}</p>
//                   <p className="price">₹ {c.price}</p>

//                   {/* ✅ Batch Select */}
//                   <select
//                     className="batch-select"
//                     value={selectedBatches[c.wishlistId] || ""}
//                     onChange={(e) =>
//                       setSelectedBatches({
//                         ...selectedBatches,
//                         [c.wishlistId]: Number(e.target.value),
//                       })
//                     }
//                   >
//                     {c.batches?.map((b) => (
//                       <option key={b.batchId} value={b.batchId}>
//                         {b.batchName}
//                       </option>
//                     ))}
//                   </select>

//                   {/* ✅ Selected Batch Info */}
//                   {selectedBatch && (
//                     <>
//                       <p>📅 {selectedBatch.startDate} → {selectedBatch.endDate}</p>
//                       <p>⏳ {selectedBatch.durationInMonths} Months</p>
//                       <p>⭐ {(selectedBatch.averageRating || 0).toFixed(1)} / 5</p>
//                     </>
//                   )}

//                   <button onClick={() => moveToCart(c.wishlistId)}>
//                     Move to Cart 🛒
//                   </button>

//                   <button
//                     className="wishlist-btn"
//                     onClick={() => removeFromWishlist(c.wishlistId)}
//                   >
//                     Remove ❌
//                   </button>
//                 </div>
//               </div>
//             );
//           })
//         ) : (
//           <p style={{ textAlign: "center", marginTop: "20px" }}>
//             Wishlist is empty ❤️
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default Wishlist;

import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./Courses.css";

function Toast({ message, type, onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "12px 16px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        minWidth: "220px",
        maxWidth: "320px",
        animation: "slideIn 0.3s ease",
      }}
    >
      {/* Icon circle */}
      <div
        style={{
          width: "28px",
          height: "28px",
          borderRadius: "50%",
          background: isSuccess ? "#7c3aed" : "#fee2e2",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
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
      <span
        style={{
          fontSize: "14px",
          fontWeight: 500,
          color: "#111827",
          flex: 1,
        }}
      >
        {message}
      </span>

      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "0",
          display: "flex",
          alignItems: "center",
          color: "#9ca3af",
          flexShrink: 0,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 4L12 12M12 4L4 12"
            stroke="#9ca3af"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(60px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [selectedBatches, setSelectedBatches] = useState({});
  const [toast, setToast] = useState({ message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast({ message: "", type: "success" });
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const res = await API.get("/student/wishlist");
      setWishlist(res.data);

      const defaults = {};
      res.data.forEach((item) => {
        if (item.batches && item.batches.length > 0) {
          defaults[item.wishlistId] = item.batches[0].batchId;
        }
      });
      setSelectedBatches(defaults);
    } catch (error) {
      console.log(error);
    }
  };

  const moveToCart = async (wishlistId) => {
    try {
      const batchId = selectedBatches[wishlistId];

      if (!batchId) {
        showToast("Please select a batch first", "error");
        return;
      }

      await API.post(`/student/move-to-cart/${wishlistId}?batchId=${batchId}`);
      showToast("Moved to Cart 🛒", "success");
      loadWishlist();
    } catch (error) {
      showToast(error.response?.data || "Something went wrong", "error");
    }
  };

  const removeFromWishlist = async (id) => {
    try {
      await API.delete(`/student/remove-from-wishlist/${id}`);
      showToast("Removed from Wishlist", "success");
      loadWishlist();
    } catch (error) {
      showToast(error.response?.data || "Something went wrong", "error");
    }
  };

  return (
    <div className="courses-wrapper">
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />

      <h2 className="title">My Wishlist ❤️</h2>

      <div className="courses-grid">
        {wishlist.length > 0 ? (
          wishlist.map((c) => {
            const selectedBatch = c.batches?.find(
              (b) => b.batchId === selectedBatches[c.wishlistId]
            );

            return (
              <div className="course-card" key={c.wishlistId}>
                <div className="image-box">
                  <img
                    src={c.imageUrl}
                    alt="course"
                    style={{
                      width: "120px",
                      height: "120px",
                      objectFit: "contain",
                    }}
                  />
                </div>

                <div className="course-body">
                  <h3>{c.courseName}</h3>
                  <p className="teacher">👨‍🏫 {c.teacherName}</p>
                  <p className="price">₹ {c.price}</p>

                  {/* Batch Select */}
                  <select
                    className="batch-select"
                    value={selectedBatches[c.wishlistId] || ""}
                    onChange={(e) =>
                      setSelectedBatches({
                        ...selectedBatches,
                        [c.wishlistId]: Number(e.target.value),
                      })
                    }
                  >
                    {c.batches?.map((b) => (
                      <option key={b.batchId} value={b.batchId}>
                        {b.batchName}
                      </option>
                    ))}
                  </select>

                  {/* Selected Batch Info */}
                  {selectedBatch && (
                    <>
                      <p>📅 {selectedBatch.startDate} → {selectedBatch.endDate}</p>
                      <p>⏳ {selectedBatch.durationInMonths} Months</p>
                      <p>⭐ {(selectedBatch.averageRating || 0).toFixed(1)} / 5</p>
                    </>
                  )}

                  <button onClick={() => moveToCart(c.wishlistId)}>
                    Move to Cart 🛒
                  </button>

                  <button
                    className="wishlist-btn"
                    onClick={() => removeFromWishlist(c.wishlistId)}
                  >
                    Remove ❌
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ textAlign: "center", marginTop: "20px" }}>
            Wishlist is empty ❤️
          </p>
        )}
      </div>
    </div>
  );
}

export default Wishlist;