import React, { useState, useEffect } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

// ── Toast Notification (Bottom-Left) ─────────────────────────────────────────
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
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(-80px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .toast-popup {
          position: fixed;
          bottom: 24px;
          left: 24px;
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
          max-width: 300px;
          animation: toastSlideIn 0.3s ease;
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
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
          flex-shrink: 0;
          width: auto !important;
        }
        @media (max-width: 480px) {
          .toast-popup {
            left: 12px;
            right: 12px;
            bottom: 16px;
            max-width: unset;
          }
        }
      `}</style>

      <div className="toast-popup">
        {/* Icon */}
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

// ── Checkout Component ────────────────────────────────────────────────────────
function Checkout() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    city: "",
    pincode: "",
    paymentMethod: "COD",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const showToast = (message, type = "success") =>
    setToast({ message, type });

  const closeToast = () =>
    setToast({ message: "", type: "success" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const goBack = () => navigate(-1);
  const goToCart = () => navigate("/cart");

  const validateForm = () => {
    let newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.phone) {
      newErrors.phone = "Phone is required";
    } else if (!/^\d{10}$/.test(form.phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }
    if (!form.pincode) {
      newErrors.pincode = "Pincode is required";
    } else if (!/^\d{6}$/.test(form.pincode)) {
      newErrors.pincode = "Pincode must be 6 digits";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      const existingScript = document.getElementById("razorpay-script");
      if (existingScript) { resolve(true); return; }
      const script = document.createElement("script");
      script.id = "razorpay-script";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const payNow = async () => {
    if (!validateForm()) return;
    setLoading(true);

    try {
      if (form.paymentMethod === "COD") {
        await API.post("/student/create-order");
        await API.post("/student/confirm-order", form);
        showToast("Order Placed Successfully 🎉", "success");
        setTimeout(() => navigate("/user/my-courses"), 1500);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        showToast("Razorpay SDK failed to load", "error");
        return;
      }

      await API.post("/student/create-order");
      let orderData = null;
      let simulate = false;
      try {
        const orderRes = await API.post("/student/create-razorpay-order");
        orderData = orderRes.data;
      } catch (err) {
        console.warn("Backend Razorpay order creation failed, prompting simulation fallback.", err);
        simulate = true;
      }

      if (simulate || !orderData || !orderData.razorpayOrderId) {
        if (window.confirm("Razorpay order creation failed (likely due to invalid/expired test keys). Would you like to simulate a successful online payment to test the flow?")) {
          try {
            await API.post("/student/verify-payment", {
              razorpayOrderId: "pay_mock_" + Math.random().toString(36).substring(7),
              razorpayPaymentId: "pay_mock_payment_" + Math.random().toString(36).substring(7),
              razorpaySignature: "mock_signature",
              name: form.name,
              address: form.address,
              phone: form.phone,
              city: form.city,
              pincode: form.pincode,
              paymentMethod: "ONLINE",
            });
            showToast("Payment Simulated Successfully 🎉", "success");
            setTimeout(() => navigate("/user/my-courses"), 1500);
          } catch (error) {
            showToast(error.response?.data || "Payment Simulation Failed", "error");
          }
          return;
        } else {
          showToast("Payment Failed", "error");
          return;
        }
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Student Management System",
        description: "Course Purchase Payment",
        order_id: orderData.razorpayOrderId,

        handler: async function (response) {
          try {
            await API.post("/student/verify-payment", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              name: form.name,
              address: form.address,
              phone: form.phone,
              city: form.city,
              pincode: form.pincode,
              paymentMethod: "ONLINE",
            });
            showToast("Payment Successful 🎉", "success");
            setTimeout(() => navigate("/user/my-courses"), 1500);
          } catch (error) {
            showToast(
              error.response?.data || "Payment Verification Failed",
              "error"
            );
          }
        },

        prefill: { name: form.name, contact: form.phone },
        theme: { color: "#3399cc" },
        modal: { ondismiss: () => setLoading(false) },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      showToast(error.response?.data || "Payment Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-wrapper">
      {/* ── Toast bottom-left ── */}
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />

      <div className="checkout-box">
        <h2>Checkout 💳</h2>

        <div className="form-group">
          <div>
            <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} />
            {errors.name && <p className="error">{errors.name}</p>}
          </div>
          <div>
            <input name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <input name="address" placeholder="Full Address" value={form.address} onChange={handleChange} />
          {errors.address && <p className="error">{errors.address}</p>}
        </div>

        <div className="form-group">
          <div>
            <input name="city" placeholder="City" value={form.city} onChange={handleChange} />
            {errors.city && <p className="error">{errors.city}</p>}
          </div>
          <div>
            <input name="pincode" placeholder="Pincode" value={form.pincode} onChange={handleChange} />
            {errors.pincode && <p className="error">{errors.pincode}</p>}
          </div>
        </div>

        <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
          <option value="COD">Cash on Delivery</option>
          <option value="ONLINE">Online Payment</option>
        </select>

        <div className="checkout-actions">
          <button className="cart-btn" onClick={goToCart}>
            Back to Cart 🛒
          </button>
          <button
            onClick={payNow}
            disabled={
              loading ||
              !form.name ||
              !form.address ||
              !form.phone ||
              !form.city ||
              !form.pincode
            }
          >
            {loading ? "Processing..." : "Pay Now 💳"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;