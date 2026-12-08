import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import { AUDIENCES, CATEGORIES } from "../categories";
import AddToCartButton from "../AddToCartButton";
import Reviews from "../Reviews";

const API = `${SERVER}/api/products`;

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
  const [uploading, setUploading] = useState(false);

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
      audience: product.audience || "Unisex",
      imageUrl: product.imageUrl || "",
    });
    setError("");
    setEditing(true);
  }

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`${SERVER}/api/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setForm((f) => ({ ...f, imageUrl: data.imageUrl }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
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

  if (loading) {
    return (
      <div className="page">
        <p>Loading...</p>
      </div>
    );
  }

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
          <select value={form.audience} onChange={change("audience")}>
            {AUDIENCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <label className="file-label">
            Photo (choose a new one to replace it)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
            />
          </label>
          {uploading && <p>Uploading...</p>}
          {form.imageUrl ? (
            <img className="preview" src={imgSrc(form.imageUrl)} alt="Preview" />
          ) : (
            <p>No photo yet.</p>
          )}

          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy || uploading}>
            {busy ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setEditing(false)}
          >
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
          <p className="category">
            {product.category} · {product.audience || "Unisex"}
          </p>
          <p>{product.description || "No description."}</p>
          <AddToCartButton product={product} isOwner={isOwner} />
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

      <Reviews productId={product._id} />
    </div>
  );
}