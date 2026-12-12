import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";

const STATUSES = ["placed", "shipped", "delivered"];

export default function SellerOrders() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${SERVER}/api/orders/received`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || "Could not load orders");
        setOrders(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  async function changeStatus(orderId, productId, status) {
    setError("");
    try {
      const res = await fetch(
        `${SERVER}/api/orders/${orderId}/items/${productId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update status");
      setOrders((list) =>
        list.map((o) =>
          o._id !== orderId
            ? o
            : {
                ...o,
                items: o.items.map((i) =>
                  String(i.product) === String(productId) ? { ...i, status } : i
                ),
              }
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <h1>Orders received</h1>

      {error && <p className="error">{error}</p>}
      {loading && !error && <p>Loading...</p>}
      {!loading && !error && orders.length === 0 && (
        <p>No one has bought your items yet.</p>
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
              <select
                className="status-select"
                value={item.status}
                onChange={(e) =>
                  changeStatus(order._id, item.product, e.target.value)
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <p className="category">
            Ship to: {order.shipping.name}, {order.shipping.phone},{" "}
            {order.shipping.address}
          </p>
        </div>
      ))}
    </div>
  );
}