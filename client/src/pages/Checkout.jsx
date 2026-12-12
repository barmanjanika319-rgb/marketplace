import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useCart } from "../CartContext";
import { SERVER } from "../config";

export default function Checkout() {
  const { user, token } = useAuth();
  const { items, total, removeMany, clear } = useCart();
  const navigate = useNavigate();
  const [name, setName] = useState(user ? user.name : "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" />;

  if (items.length === 0) {
    return (
      <div className="page">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/">Browse products</Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${SERVER}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productIds: items.map((i) => i._id),
          colors: Object.fromEntries(items.map((i) => [i._id, i.color || ""])),
          sizes: Object.fromEntries(items.map((i) => [i._id, i.size || ""])),
          shipping: { name, phone, address },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.unavailable) removeMany(data.unavailable);
        throw new Error(data.error || "Could not place the order");
      }
      clear();
      navigate("/orders", { state: { justOrdered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <textarea
            placeholder="Delivery address"
            rows={4}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          <p className="category">
            Payment: pay on delivery (demo only, no real payment is taken).
          </p>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Placing order..." : "Place order"}
          </button>
        </form>

        <div className="summary">
          <h3>Order summary</h3>
          {items.map((item) => (
            <div className="summary-row" key={item._id}>
              <span>
                {item.title}
                {item.color ? ` · ${item.color}` : ""}
                {item.size ? ` · ${item.size}` : ""}
              </span>
              <span>${item.price}</span>
            </div>
          ))}
          <div className="summary-row total-row">
            <strong>Total</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}