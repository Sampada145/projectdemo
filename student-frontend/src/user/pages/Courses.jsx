// import React, { useEffect, useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import API from "../../services/api";
// import "./Courses.css";

// function Courses() {
//   const [courses, setCourses] = useState([]);
//   const [myCourses, setMyCourses] = useState([]);
//   const [cartItems, setCartItems] = useState([]);
//   const [wishlistItems, setWishlistItems] = useState([]);
//   const [selectedBatches, setSelectedBatches] = useState({});

//   const navigate = useNavigate();
//   const location = useLocation();

//   // Purchased check
//   const isPurchased = (courseId, batchId) => {
//     return myCourses.some(
//       (c) => c.courseId === courseId && c.batchId === batchId
//     );
//   };

//   // Already in cart check
//   const isInCart = (courseId, batchId) => {
//     return cartItems.some(
//       (c) => c.courseId === courseId && c.batchId === batchId
//     );
//   };

//   // Already in wishlist check
//   const isInWishlist = (courseId) => {
//     return wishlistItems.some((w) => w.courseId === courseId);
//   };

//   // Load all courses
//   const loadCourses = async () => {
//     try {
//       const res = await API.get("/student/all-courses");
//       setCourses(res.data);

//       const defaults = {};
//       res.data.forEach((course) => {
//         if (course.batches?.length > 0) {
//           defaults[course.courseId] = course.batches[0].batchId;
//         }
//       });
//       setSelectedBatches(defaults);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   // Load purchased courses
//   const loadMyCourses = async () => {
//     try {
//       const res = await API.get("/student/my-courses");
//       setMyCourses(res.data);
//     } catch (error) {
//       console.log(error);

//       if (error.response?.data?.includes("JWT")) {
//         setMyCourses([]);
//       }
//     }
//   };

//   // Load cart
//   const loadCart = async () => {
//     try {
//       const res = await API.get("/student/cart");
//       setCartItems(res.data);
//     } catch (error) {
//       console.log(error);

//       if (error.response?.data?.includes("JWT")) {
//         setCartItems([]);
//       }
//     }
//   };

//   // Load wishlist
//   const loadWishlist = async () => {
//     try {
//       const res = await API.get("/student/wishlist");
//       setWishlistItems(res.data);
//     } catch (error) {
//       console.log(error);

//       if (error.response?.data?.includes("JWT")) {
//         setWishlistItems([]);
//       }
//     }
//   };

//   // Search courses
//   const searchCourses = async (keyword) => {
//     try {
//       const res = await API.get(`/student/search?keyword=${keyword}`);
//       setCourses(res.data);

//       const defaults = {};
//       res.data.forEach((course) => {
//         if (course.batches?.length > 0) {
//           defaults[course.courseId] = course.batches[0].batchId;
//         }
//       });
//       setSelectedBatches(defaults);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   useEffect(() => {
//     const params = new URLSearchParams(location.search);
//     const keyword = params.get("search");
//     const token = localStorage.getItem("token");

//     if (keyword && keyword.trim() !== "") {
//       searchCourses(keyword);
//     } else {
//       loadCourses();
//     }

//     // Protected APIs only when logged in
//     if (token) {
//       loadMyCourses();
//       loadCart();
//       loadWishlist();
//     } else {
//       setMyCourses([]);
//       setCartItems([]);
//       setWishlistItems([]);
//     }
//   }, [location.search]);

//   // Add to cart
//   const addToCart = async (courseId) => {
//     const token = localStorage.getItem("token");

//     if (!token) {
//       alert("Please login first ❌");
//       return;
//     }

//     const batchId = selectedBatches[courseId];

//     if (!batchId) {
//       alert("Please select batch first ❌");
//       return;
//     }

//     if (isPurchased(courseId, batchId)) {
//       alert("Already Purchased ✅");
//       return;
//     }

//     if (isInCart(courseId, batchId)) {
//       alert("Already in Cart 🛒");
//       return;
//     }

//     try {
//       const res = await API.post(
//         `/student/add-to-cart?courseId=${courseId}&batchId=${batchId}`
//       );
//       alert(res.data);
//       loadCart();
//     } catch (error) {
//       const msg = error.response?.data || "";

//       if (msg.includes("already purchased")) {
//         alert("Already Purchased ✅");
//       } else if (msg.includes("already in cart")) {
//         alert("Already in Cart 🛒");
//       } else if (msg.includes("JWT")) {
//         alert("Already purchased  ❌");
//       } else {
//         alert(msg || "Error ❌");
//       }
//     }
//   };

//   // Add to wishlist
//   const addToWishlist = async (courseId) => {
//     const token = localStorage.getItem("token");

//     if (!token) {
//       alert("Please login first ❌");
//       return;
//     }

//     if (isInWishlist(courseId)) {
//       alert("Already in Wishlist ❤️");
//       return;
//     }

//     try {
//       const res = await API.post(`/student/add-to-wishlist?courseId=${courseId}`);
//       alert(res.data);
//       loadWishlist();
//     } catch (error) {
//       const msg = error.response?.data || "";

//       if (msg.includes("already")) {
//         alert("Already in Wishlist ❤️");
//       } else if (msg.includes("JWT")) {
//         alert("All Ready Purchased ❌");
//       } else {
//         alert(msg || "Error ❌");
//       }
//     }
//   };

//   return (
//     <div className="courses-wrapper">
//       <h2 className="title">All Courses</h2>

//       <div className="courses-grid">
//         {courses.length > 0 ? (
//           courses.map((c) => {
//             const selectedBatch = c.batches?.find(
//               (b) => b.batchId === selectedBatches[c.courseId]
//             );

//             const purchased = isPurchased(c.courseId, selectedBatches[c.courseId]);
//             const inCart = isInCart(c.courseId, selectedBatches[c.courseId]);
//             const inWishlist = isInWishlist(c.courseId);

//             return (
//               <div className="course-card" key={c.courseId}>
//                 <div
//                   className="image-box"
//                   onClick={() =>
//                     navigate(`/user/course/${c.courseId}/batch/${selectedBatches[c.courseId]}`)
//                   }
//                   style={{ cursor: "pointer" }}
//                 >
//                   <img src={c.imageUrl} alt="course" />
//                 </div>

//                 <div className="course-body">
//                   <h3
//                     style={{ cursor: "pointer" }}
//                     onClick={() =>
//                       navigate(`/user/course/${c.courseId}/batch/${selectedBatches[c.courseId]}`)
//                     }
//                   >
//                     {c.courseName}
//                   </h3>

//                   <p className="teacher">👨‍🏫 {c.teacherName}</p>
//                   <p className="desc">{c.description}</p>
//                   <p className="price">₹ {c.price}</p>

//                   <select
//                     className="batch-select"
//                     value={selectedBatches[c.courseId] || ""}
//                     onChange={(e) =>
//                       setSelectedBatches({
//                         ...selectedBatches,
//                         [c.courseId]: Number(e.target.value),
//                       })
//                     }
//                   >
//                     {c.batches?.map((b) => (
//                       <option key={b.batchId} value={b.batchId}>
//                         {b.batchName}
//                       </option>
//                     ))}
//                   </select>

//                   {selectedBatch && (
//                     <>
//                       <p>📅 {selectedBatch.startDate} → {selectedBatch.endDate}</p>
//                       <p>⏳ {selectedBatch.durationInMonths} Months</p>
//                       <p>⭐ {(selectedBatch.averageRating || 0).toFixed(1)} / 5</p>
//                     </>
//                   )}

//                   <button
//                     className="wishlist-btn"
//                     onClick={() => addToWishlist(c.courseId)}
//                     disabled={inWishlist}
//                   >
//                     {inWishlist ? "Already in Wishlist ❤️" : "❤️ Wishlist"}
//                   </button>

//                   <button
//                     onClick={() => addToCart(c.courseId)}
//                     disabled={purchased || inCart}
//                   >
//                     {purchased
//                       ? "Already Purchased ✅"
//                       : inCart
//                       ? "Already in Cart 🛒"
//                       : "Add to Cart 🛒"}
//                   </button>
//                 </div>
//               </div>
//             );
//           })
//         ) : (
//           <p>No courses found 😢</p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default Courses;




import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../../services/api";
import "./Courses.css";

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
          <button className="toast-close" onClick={() => removeToast(t.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", icon = null) => {
    const icons = { success: "✓", error: "✕", warning: "!", info: "i", cart: "🛒", heart: "♥" };
    const id = ++toastId;

    setToasts((prev) => [
      ...prev,
      { id, message, type, icon: icon || icons[type] || icons.info },
    ]);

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
function Courses() {
  const [courses, setCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [selectedBatches, setSelectedBatches] = useState({});

  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isPurchased = (courseId, batchId) =>
    myCourses.some((c) => c.courseId === courseId && c.batchId === batchId);

  const isInCart = (courseId, batchId) =>
    cartItems.some((c) => c.courseId === courseId && c.batchId === batchId);

  const isInWishlist = (courseId) =>
    wishlistItems.some((w) => w.courseId === courseId);

  const loadCourses = async () => {
    try {
      const res = await API.get("/student/all-courses");
      setCourses(res.data);
      const defaults = {};
      res.data.forEach((course) => {
        if (course.batches?.length > 0)
          defaults[course.courseId] = course.batches[0].batchId;
      });
      setSelectedBatches(defaults);
    } catch (error) {
      console.log(error);
    }
  };

  const loadMyCourses = async () => {
    try {
      const res = await API.get("/student/my-courses");
      setMyCourses(res.data);
    } catch (error) {
      console.log(error);
      if (error.response?.data?.includes("JWT")) setMyCourses([]);
    }
  };

  const loadCart = async () => {
    try {
      const res = await API.get("/student/cart");
      setCartItems(res.data);
    } catch (error) {
      console.log(error);
      if (error.response?.data?.includes("JWT")) setCartItems([]);
    }
  };

  const loadWishlist = async () => {
    try {
      const res = await API.get("/student/wishlist");
      setWishlistItems(res.data);
    } catch (error) {
      console.log(error);
      if (error.response?.data?.includes("JWT")) setWishlistItems([]);
    }
  };

  const searchCourses = async (keyword) => {
    try {
      const res = await API.get(`/student/search?keyword=${keyword}`);
      setCourses(res.data);
      const defaults = {};
      res.data.forEach((course) => {
        if (course.batches?.length > 0)
          defaults[course.courseId] = course.batches[0].batchId;
      });
      setSelectedBatches(defaults);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const keyword = params.get("search");
    const token = localStorage.getItem("token");

    if (keyword && keyword.trim() !== "") {
      searchCourses(keyword);
    } else {
      loadCourses();
    }

    if (token) {
      loadMyCourses();
      loadCart();
      loadWishlist();
    } else {
      setMyCourses([]);
      setCartItems([]);
      setWishlistItems([]);
    }
  }, [location.search]);

  const addToCart = async (courseId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      showToast("Please login first", "warning");
      return;
    }

    const batchId = selectedBatches[courseId];
    if (!batchId) {
      showToast("Please select a batch first", "warning");
      return;
    }

    if (isPurchased(courseId, batchId)) {
      showToast("You already own this course", "success");
      return;
    }

    if (isInCart(courseId, batchId)) {
      showToast("Already in your cart", "info", "🛒");
      return;
    }

    try {
      const res = await API.post(
        `/student/add-to-cart?courseId=${courseId}&batchId=${batchId}`
      );
      showToast(res.data || "Added to cart!", "success", "🛒");
      loadCart();
    } catch (error) {
      const msg = error.response?.data || "";
      if (msg.includes("already purchased") || msg.includes("JWT")) {
        showToast("Already Purchased", "success");
      } else if (msg.includes("already in cart")) {
        showToast("Already in your cart", "info", "🛒");
      } else {
        showToast(msg || "Something went wrong", "error");
      }
    }
  };

  const addToWishlist = async (courseId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      showToast("Please login first", "warning");
      return;
    }

    if (isInWishlist(courseId)) {
      showToast("Already in your wishlist", "info", "♥");
      return;
    }

    try {
      const res = await API.post(
        `/student/add-to-wishlist?courseId=${courseId}`
      );
      showToast(res.data || "Added to wishlist!", "success", "♥");
      loadWishlist();
    } catch (error) {
      const msg = error.response?.data || "";
      if (msg.includes("already") || msg.includes("JWT")) {
        showToast("Already Purchased", "info", "♥");
      } else {
        showToast(msg || "Something went wrong", "error");
      }
    }
  };

  return (
    <div className="courses-wrapper">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <h2 className="title">All Courses</h2>

      <div className="courses-grid">
        {courses.length > 0 ? (
          courses.map((c) => {
            const selectedBatch = c.batches?.find(
              (b) => b.batchId === selectedBatches[c.courseId]
            );

            const purchased = isPurchased(c.courseId, selectedBatches[c.courseId]);
            const inCart = isInCart(c.courseId, selectedBatches[c.courseId]);
            const inWishlist = isInWishlist(c.courseId);

            return (
              <div className="course-card" key={c.courseId}>
                <div className="image-box">
                  <img src={c.imageUrl} alt="course" />
                </div>

                <div className="course-body">
                  <h3
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(
                        `/user/course/${c.courseId}/batch/${selectedBatches[c.courseId]}`
                      )
                    }
                  >
                    {c.courseName}
                  </h3>

                  <p className="teacher">👨‍🏫 {c.teacherName}</p>
                  <p className="desc">{c.description}</p>
                  <p className="price">₹ {c.price}</p>

                  <select
                    className="batch-select"
                    value={selectedBatches[c.courseId] || ""}
                    onChange={(e) =>
                      setSelectedBatches({
                        ...selectedBatches,
                        [c.courseId]: Number(e.target.value),
                      })
                    }
                  >
                    {c.batches?.map((b) => (
                      <option key={b.batchId} value={b.batchId}>
                        {b.batchName}
                      </option>
                    ))}
                  </select>

                  {selectedBatch && (
                    <>
                      <p>
                        📅 {selectedBatch.startDate} → {selectedBatch.endDate}
                      </p>
                      <p>⏳ {selectedBatch.durationInMonths} Months</p>
                      <p>⭐ {(selectedBatch.averageRating || 0).toFixed(1)} / 5</p>
                    </>
                  )}

                  <button
                    className="wishlist-btn"
                    onClick={() => addToWishlist(c.courseId)}
                    disabled={inWishlist}
                  >
                    {inWishlist ? "♥ In Wishlist" : "♥ Wishlist"}
                  </button>

                  <button
                    onClick={() => addToCart(c.courseId)}
                    disabled={purchased || inCart}
                  >
                    {purchased
                      ? "✓ Already Purchased"
                      : inCart
                      ? "🛒 In Cart"
                      : "Add to Cart"}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p>No courses found</p>
        )}
      </div>
    </div>
  );
}

export default Courses;