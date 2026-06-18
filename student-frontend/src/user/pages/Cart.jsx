import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const res = await API.get("/student/cart");
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ REMOVE ITEM
  const removeItem = async (id) => {
    try {
      await API.delete(`/student/remove-from-cart/${id}`);
      setCart((prev) => prev.filter((item) => item.cartId !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ UPDATE QUANTITY
  const updateQty = async (id, newQty) => {
    if (newQty < 1) return;

    try {
      await API.put(`/student/update-quantity?cartId=${id}&quantity=${newQty}`);

      setCart((prev) =>
        prev.map((item) =>
          item.cartId === id
            ? {
                ...item,
                quantity: newQty,
                totalPrice: item.price * newQty,
              }
            : item
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ TOTAL
  const total = cart.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

  // ✅ CHECKOUT
  const goToCheckout = async () => {
    if (cart.length === 0) {
      alert("Cart empty ❌");
      return;
    }

    setLoading(true);

    try {
      await API.post("/student/create-order");
      navigate("/checkout");
    } catch (e) {
      alert(e.response?.data || "Error ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cart-wrapper">
      <h2>Your Cart 🛒</h2>

      {cart.length === 0 ? (
        <div className="empty-cart">Cart is empty ❌</div>
      ) : (
        <>
          <div className="cart-list">
            {cart.map((item) => (
              <div className="cart-item" key={item.cartId}>
                <img
                  src={item.imageUrl || "/no-image.png"}
                  alt="course"
                  style={{ width: "120px", height: "80px", objectFit: "contain" }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/no-image.png";
                  }}
                />

                <div className="cart-info">
                  <h3>{item.courseName}</h3>

                  {/* ✅ Batch Name */}
                  <p className="batch">📚 Batch: {item.batchName}</p>

                  {/* ✅ Batch Dates */}
                  <p className="batch-dates">
                    📅 {item.startDate} → {item.endDate}
                  </p>

                  <p className="price">₹ {item.price}</p>

                  <div className="qty">
                    <button onClick={() => updateQty(item.cartId, item.quantity - 1)}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQty(item.cartId, item.quantity + 1)}>
                      +
                    </button>
                  </div>

                  {/* ✅ Item Total */}
                  <p className="item-total">Total: ₹ {item.totalPrice}</p>
                </div>

                <button
                  onClick={() => removeItem(item.cartId)}
                  className="remove-btn"
                >
                  ❌
                </button>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <h3>Total: ₹ {total}</h3>

           
       
            

            <button
              onClick={goToCheckout}
              disabled={loading}
              className="checkout-btn"
            >
              {loading ? "Processing..." : "Proceed to Checkout"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;