// // src/pages/admin/AdminOrders.jsx
// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./AdminOrders.css";

// function AdminOrders() {
//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [filterStatus, setFilterStatus] = useState("all");
//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     loadOrders();
//   }, []);

//   const loadOrders = async () => {
//     setLoading(true);
//     try {
//       const res = await API.get("/admin/orders");
//       setOrders(res.data);
//     } catch (err) {
//       console.log(err);
//       alert("Error loading orders ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const approveOrder = async (id) => {
//     if (window.confirm("Approve this order?")) {
//       try {
//         await API.put(`/admin/approve-order/${id}`);
//         loadOrders();
//         alert("Order approved successfully ✅");
//       } catch (err) {
//         console.log(err);
//         alert("Failed to approve order ❌");
//       }
//     }
//   };

//   const rejectOrder = async (id) => {
//     if (window.confirm("Reject this order?")) {
//       try {
//         await API.put(`/admin/reject-order/${id}`);
//         loadOrders();
//         alert("Order rejected ❌");
//       } catch (err) {
//         console.log(err);
//         alert("Failed to reject order ❌");
//       }
//     }
//   };

//   const filteredOrders = orders.filter((order) => {
//     const search = searchTerm.toLowerCase();

//     const matchesSearch =
//       order.userEmail?.toLowerCase().includes(search) ||
//       order.courseName?.toLowerCase().includes(search) ||
//       order.batchName?.toLowerCase().includes(search) ||
//       order.teacherName?.toLowerCase().includes(search);

//     const matchesStatus =
//       filterStatus === "all" ||
//       (filterStatus === "approved" && order.approvalStatus === "APPROVED") ||
//       (filterStatus === "pending" &&
//         (!order.approvalStatus || order.approvalStatus === "PENDING")) ||
//       (filterStatus === "rejected" && order.approvalStatus === "REJECTED");

//     return matchesSearch && matchesStatus;
//   });

//   const stats = {
//     total: orders.length,
//     approved: orders.filter((o) => o.approvalStatus === "APPROVED").length,
//     pending: orders.filter(
//       (o) => !o.approvalStatus || o.approvalStatus === "PENDING"
//     ).length,
//     rejected: orders.filter((o) => o.approvalStatus === "REJECTED").length,
//     totalRevenue: orders
//       .filter((o) => o.approvalStatus === "APPROVED")
//       .reduce((sum, o) => sum + (o.amount || 0), 0),
//   };

//   const getStatusColor = (status) => {
//     switch (status) {
//       case "APPROVED":
//         return "approved";
//       case "REJECTED":
//         return "rejected";
//       default:
//         return "pending";
//     }
//   };

//   const getBadgeIcon = (status) => {
//     switch (status) {
//       case "APPROVED":
//         return "✅";
//       case "REJECTED":
//         return "❌";
//       default:
//         return "⏳";
//     }
//   };

//   return (
//     <div className="admin-orders-page">
//       <div className="orders-container">
//         <div className="page-header">
//           <div className="header-content">
//             <div>
//               <h1>Manage Orders</h1>
//               <p>View and process all customer orders</p>
//             </div>
//           </div>
//         </div>

//         <div className="stats-grid">
//           <div className="stat-card total">
//             <div>
//               <span className="stat-value">{stats.total}</span>
//               <span className="stat-label">Total Orders</span>
//             </div>
//           </div>

//           <div className="stat-card approved">
//             <div>
//               <span className="stat-value">{stats.approved}</span>
//               <span className="stat-label">Approved</span>
//             </div>
//           </div>

//           <div className="stat-card pending">
//             <div>
//               <span className="stat-value">{stats.pending}</span>
//               <span className="stat-label">Pending</span>
//             </div>
//           </div>

//           <div className="stat-card rejected">
//             <div>
//               <span className="stat-value">{stats.rejected}</span>
//               <span className="stat-label">Rejected</span>
//             </div>
//           </div>

//           <div className="stat-card revenue">
//             <div>
//               <span className="stat-value">₹{stats.totalRevenue.toLocaleString()}</span>
//               <span className="stat-label">Total Revenue</span>
//             </div>
//           </div>
//         </div>

//         <div className="filters-section">
//           <div className="search-wrapper">
//             <span className="search-icon">🔍</span>
//             <input
//               type="text"
//               placeholder="Search by email, course, batch or teacher..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="search-input"
//             />
//             {searchTerm && (
//               <button className="clear-search" onClick={() => setSearchTerm("")}>
//                 ✕
//               </button>
//             )}
//           </div>

//           <div className="status-filters">
//             <button
//               className={`filter-btn ${filterStatus === "all" ? "active" : ""}`}
//               onClick={() => setFilterStatus("all")}
//             >
//               All
//             </button>
//             <button
//               className={`filter-btn ${filterStatus === "pending" ? "active" : ""}`}
//               onClick={() => setFilterStatus("pending")}
//             >
//               Pending
//             </button>
//             <button
//               className={`filter-btn ${filterStatus === "approved" ? "active" : ""}`}
//               onClick={() => setFilterStatus("approved")}
//             >
//               Approved
//             </button>
//             <button
//               className={`filter-btn ${filterStatus === "rejected" ? "active" : ""}`}
//               onClick={() => setFilterStatus("rejected")}
//             >
//               Rejected
//             </button>
//           </div>
//         </div>

//         <div className="table-container">
//           {loading ? (
//             <div className="loading-state">
//               <div className="spinner"></div>
//               <p>Loading orders...</p>
//             </div>
//           ) : filteredOrders.length === 0 ? (
//             <div className="empty-state">
//               <h3>No orders found</h3>
//               <p>{searchTerm ? "Try a different search term" : "No orders available"}</p>
//             </div>
//           ) : (
//             <div className="table-wrapper">
//               <table className="orders-table">
//                 <thead>
//                   <tr>
//                     <th>Order ID</th>
//                     <th>Customer</th>
//                     <th>Course</th>
//                     <th>Batch</th>
//                     <th>Teacher</th>
//                     <th>Amount</th>
//                     <th>Order Status</th>
//                     <th>Approval Status</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredOrders.map((order) => (
//                     <tr
//                       key={order.orderId}
//                       className={`status-row ${getStatusColor(order.approvalStatus)}`}
//                     >
//                       <td className="order-id">#{order.orderId}</td>

//                       <td>{order.userEmail}</td>
//                       <td>{order.courseName}</td>
//                       <td>{order.batchName || "N/A"}</td>
//                       <td>{order.teacherName || "N/A"}</td>

//                       <td className="amount-cell">
//                         <span className="amount">₹{order.amount?.toLocaleString()}</span>
//                       </td>

//                       <td className="status-cell">
//                         <span className={`order-status-badge ${order.status?.toLowerCase()}`}>
//                           {order.status}
//                         </span>
//                       </td>

//                       <td className="approval-cell">
//                         <span className={`approval-badge ${getStatusColor(order.approvalStatus)}`}>
//                           {getBadgeIcon(order.approvalStatus)}{" "}
//                           {order.approvalStatus || "PENDING"}
//                         </span>
//                       </td>

//                       <td className="actions-cell">
//                         {(!order.approvalStatus || order.approvalStatus === "PENDING") ? (
//                           <div className="action-buttons">
//                             <button
//                               onClick={() => approveOrder(order.orderId)}
//                               className="approve-btn"
//                             >
//                               Approve
//                             </button>
//                             <button
//                               onClick={() => rejectOrder(order.orderId)}
//                               className="reject-btn"
//                             >
//                               Reject
//                             </button>
//                           </div>
//                         ) : (
//                           <span className="processed-label">
//                             {order.approvalStatus === "APPROVED"
//                               ? "✓ Processed"
//                               : "✗ Rejected"}
//                           </span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default AdminOrders;



import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminOrders.css";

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
          <button className="toast-close" onClick={() => removeToast(toast.id)}>✕</button>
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
function AdminOrders() {
  const { showToast, ToastContainer } = useToast();
  const { showConfirm, ConfirmDialog } = useConfirm();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/orders");
      setOrders(res.data);
    } catch (err) {
      console.log(err);
      showToast("Error loading orders", "error");
    } finally {
      setLoading(false);
    }
  };

  const approveOrder = (id) => {
    showConfirm("Are you sure you want to approve this order?", async () => {
      try {
        await API.put(`/admin/approve-order/${id}`);
        loadOrders();
        showToast("Order approved successfully", "success");
      } catch (err) {
        console.log(err);
        showToast("Failed to approve order", "error");
      }
    });
  };

  const rejectOrder = (id) => {
    showConfirm("Are you sure you want to reject this order?", async () => {
      try {
        await API.put(`/admin/reject-order/${id}`);
        loadOrders();
        showToast("Order rejected", "error");
      } catch (err) {
        console.log(err);
        showToast("Failed to reject order", "error");
      }
    });
  };

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      order.userEmail?.toLowerCase().includes(search) ||
      order.courseName?.toLowerCase().includes(search) ||
      order.batchName?.toLowerCase().includes(search) ||
      order.teacherName?.toLowerCase().includes(search);
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "approved" && order.approvalStatus === "APPROVED") ||
      (filterStatus === "pending" &&
        (!order.approvalStatus || order.approvalStatus === "PENDING")) ||
      (filterStatus === "rejected" && order.approvalStatus === "REJECTED");
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: orders.length,
    approved: orders.filter((o) => o.approvalStatus === "APPROVED").length,
    pending: orders.filter(
      (o) => !o.approvalStatus || o.approvalStatus === "PENDING"
    ).length,
    rejected: orders.filter((o) => o.approvalStatus === "REJECTED").length,
    totalRevenue: orders
      .filter((o) => o.approvalStatus === "APPROVED")
      .reduce((sum, o) => sum + (o.amount || 0), 0),
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPROVED": return "approved";
      case "REJECTED": return "rejected";
      default: return "pending";
    }
  };

  const getBadgeIcon = (status) => {
    switch (status) {
      case "APPROVED": return "✅";
      case "REJECTED": return "❌";
      default: return "⏳";
    }
  };

  return (
    <div className="admin-orders-page">
      <ToastContainer />
      <ConfirmDialog />

      <div className="orders-container">
        <div className="page-header">
          <div className="header-content">
            <div>
              <h1>Manage Orders</h1>
              <p>View and process all customer orders</p>
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card total"><div><span className="stat-value">{stats.total}</span><span className="stat-label">Total Orders</span></div></div>
          <div className="stat-card approved"><div><span className="stat-value">{stats.approved}</span><span className="stat-label">Approved</span></div></div>
          <div className="stat-card pending"><div><span className="stat-value">{stats.pending}</span><span className="stat-label">Pending</span></div></div>
          <div className="stat-card rejected"><div><span className="stat-value">{stats.rejected}</span><span className="stat-label">Rejected</span></div></div>
          <div className="stat-card revenue"><div><span className="stat-value">₹{stats.totalRevenue.toLocaleString()}</span><span className="stat-label">Total Revenue</span></div></div>
        </div>

        <div className="filters-section">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by email, course, batch or teacher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm("")}>✕</button>
            )}
          </div>
          <div className="status-filters">
            <button className={`filter-btn ${filterStatus === "all" ? "active" : ""}`} onClick={() => setFilterStatus("all")}>All</button>
            <button className={`filter-btn ${filterStatus === "pending" ? "active" : ""}`} onClick={() => setFilterStatus("pending")}>Pending</button>
            <button className={`filter-btn ${filterStatus === "approved" ? "active" : ""}`} onClick={() => setFilterStatus("approved")}>Approved</button>
            <button className={`filter-btn ${filterStatus === "rejected" ? "active" : ""}`} onClick={() => setFilterStatus("rejected")}>Rejected</button>
          </div>
        </div>

        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="empty-state">
              <h3>No orders found</h3>
              <p>{searchTerm ? "Try a different search term" : "No orders available"}</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Course</th>
                    <th>Batch</th>
                    <th>Teacher</th>
                    <th>Amount</th>
                    <th>Order Status</th>
                    <th>Approval Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.orderId} className={`status-row ${getStatusColor(order.approvalStatus)}`}>
                      <td className="order-id">#{order.orderId}</td>
                      <td>{order.userEmail}</td>
                      <td>{order.courseName}</td>
                      <td>{order.batchName || "N/A"}</td>
                      <td>{order.teacherName || "N/A"}</td>
                      <td className="amount-cell"><span className="amount">₹{order.amount?.toLocaleString()}</span></td>
                      <td className="status-cell">
                        <span className={`order-status-badge ${order.status?.toLowerCase()}`}>{order.status}</span>
                      </td>
                      <td className="approval-cell">
                        <span className={`approval-badge ${getStatusColor(order.approvalStatus)}`}>
                          {getBadgeIcon(order.approvalStatus)} {order.approvalStatus || "PENDING"}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {(!order.approvalStatus || order.approvalStatus === "PENDING") ? (
                          <div className="action-buttons">
                            <button onClick={() => approveOrder(order.orderId)} className="approve-btn">Approve</button>
                            <button onClick={() => rejectOrder(order.orderId)} className="reject-btn">Reject</button>
                          </div>
                        ) : (
                          <span className="processed-label">
                            {order.approvalStatus === "APPROVED" ? "✓ Processed" : "✗ Rejected"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;