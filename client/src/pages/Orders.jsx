import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";

export default function Orders() {
  const { user, token } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${SERVER}/api/orders/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || "Could not load your orders");
        setOrders(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="page">
      <h1>My orders</h1>

      {location.state && location.state.justOrdered && (
        <p className="success">Thank you! Your order has been placed.</p>
      )}
      {error && <p className="error">{error}</p>}
      {loading && !error && <p>Loading...</p>}
      {!loading && !error && orders.length === 0 && (
        <>
          <p>You have not ordered anything yet.</p>
          <Link to="/">Browse products</Link>
        </>
      )}

      {orders.map((order) => (
        <div className="order-card" key={order._id}>
          <div className="order-head">
            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          {order.items.map((item) => (
            <div className="cart-item" key={item.product}>
              <div className="cart-thumb">
                {item.imageUrl ? (
                  <img src={imgSrc(item.imageUrl)} alt={item.title} />
                ) : (
                  <span>No image</span>
                )}
              </div>
              <div className="cart-info">
                <Link to={`/product/${item.product}`}>{item.title}</Link>
                <p className="price">${item.price}</p>
                {item.color && <p className="category">Color: {item.color}</p>}
                {item.size && <p className="category">Size: {item.size}</p>}
              </div>
              <span className="badge">{item.status || "placed"}</span>
            </div>
          ))}
          <div className="cart-total">
            <span>Total</span>
            <strong>${order.total.toFixed(2)}</strong>
          </div>
          <p className="category">
            Delivery to: {order.shipping.name}, {order.shipping.phone},{" "}
            {order.shipping.address}
          </p>
        </div>
      ))}
    </div>
  );
}