import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { imgSrc } from "../config";

const API = "http://localhost:5001/api/products";
const CATEGORIES = ["Bags", "Clothes", "Shoes", "Hats", "Other"];

export default function ProductDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API}/${id}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || "Product not found");
        setProduct(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const isOwner = user && product && product.seller === user.id;

  function startEdit() {
    setForm({
      title: product.title,
      description: product.description || "",
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl || "",
    });
    setError("");
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setProduct(data);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete");
      navigate("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function change(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  if (loading) return <div className="page"><p>Loading...</p></div>;
  if (!product) {
    return (
      <div className="page">
        <p className="error">{error || "Product not found"}</p>
        <Link to="/">Back to products</Link>
      </div>
    );
  }

  if (editing) {
    return (
      <div className="page narrow">
        <h1>Edit product</h1>
        <form className="auth-form" onSubmit={handleSave}>
          <input value={form.title} onChange={change("title")} required />
          <textarea
            rows={3}
            value={form.description}
            onChange={change("description")}
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={change("price")}
            required
          />
          <select value={form.category} onChange={change("category")}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            placeholder="Image link (optional)"
            value={form.imageUrl}
            onChange={change("imageUrl")}
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save changes"}
          </button>
          <button type="button" className="secondary" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="page detail">
      <Link to="/">&larr; Back to products</Link>
      <div className="detail-layout">
        <div className="detail-image">
          {product.imageUrl ? (
            <img src={imgSrc(product.imageUrl)} alt={product.title} />
          ) : (
            <span>No image</span>
          )}
        </div>
        <div className="detail-info">
          <h1>{product.title}</h1>
          <p className="price big">${product.price}</p>
          <p className="category">{product.category}</p>
          <p>{product.description || "No description."}</p>
          {error && <p className="error">{error}</p>}
          {isOwner && (
            <div className="actions">
              <button onClick={startEdit}>Edit</button>
              <button className="danger" onClick={handleDelete} disabled={busy}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}