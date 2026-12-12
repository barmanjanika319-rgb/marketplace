import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import {
  AUDIENCES,
  CATEGORIES,
  CONDITIONS,
  SIZE_SUGGESTIONS,
} from "../categories";
import AddToCartButton from "../AddToCartButton";
import { ColorDot, splitColors } from "../ColorPicker";
import VariantEditor from "../VariantEditor";
import Reviews from "../Reviews";

const API = `${SERVER}/api/products`;

// Old products have only a color text, so each color gets quantity 1
function getVariants(product) {
  if (product.variants && product.variants.length > 0) return product.variants;
  return splitColors(product.color).map((color) => ({
    color,
    quantity: 1,
    image: "",
  }));
}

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
  // The color the buyer clicked, used to show the photo of that color
  const [activeColor, setActiveColor] = useState("");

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
      price: product.price,
      category: product.category,
      audience: product.audience || "Unisex",
      condition: product.condition || "Good",
      size: product.size || "",
      variants: getVariants(product),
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
      const clothes = form.category === "Clothes";
      const cleanVariants = clothes
        ? (form.variants || []).map((v) => ({
            color: v.color,
            quantity: Number(v.quantity) || 0,
            image: v.image || "",
          }))
        : [];
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          price: Number(form.price),
          category: form.category,
          audience: form.audience,
          condition: form.condition,
          size: clothes ? String(form.size).trim() : "",
          color: cleanVariants.map((v) => v.color).join(", "),
          variants: cleanVariants,
          imageUrl: form.imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setProduct(data);
      setActiveColor("");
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
    const clothes = form.category === "Clothes";
    return (
      <div className="page narrow">
        <h1>Edit product</h1>
        <form className="auth-form" onSubmit={handleSave}>
          <input value={form.title} onChange={change("title")} required />
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={change("price")}
            required
          />

          <label className="file-label">
            Category
            <select value={form.category} onChange={change("category")}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="file-label">
            Who is it for?
            <select value={form.audience} onChange={change("audience")}>
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className="file-label">
            Condition
            <select value={form.condition} onChange={change("condition")}>
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {clothes && (
            <>
              <label className="file-label">
                Size
                <input
                  list="size-options"
                  maxLength={40}
                  placeholder="Pick or type a size, e.g. M"
                  value={form.size}
                  onChange={change("size")}
                />
              </label>
              <datalist id="size-options">
                {SIZE_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>

              <VariantEditor
                value={form.variants}
                onChange={(v) => setForm((f) => ({ ...f, variants: v }))}
              />
            </>
          )}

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

  const isClothes = product.category === "Clothes";
  const showSize = isClothes && product.size;
  const variantList = isClothes ? getVariants(product) : [];
  const showColor = variantList.length > 0;

  // The photo of the chosen color, or the main photo when that color has none
  const activeVariant = variantList.find((v) => v.color === activeColor);
  const shownImage =
    (activeVariant && activeVariant.image) || product.imageUrl || "";

  return (
    <div className="page detail">
      <style>{`
        @keyframes imgFade { from { opacity: 0; } to { opacity: 1; } }
        .fade-img { animation: imgFade 0.35s ease; }
        @media (prefers-reduced-motion: reduce) {
          .fade-img { animation: none; }
        }
      `}</style>

      <Link to="/">&larr; Back to products</Link>
      <div className="detail-layout">
        <div className="detail-image">
          {shownImage ? (
            <img
              key={shownImage}
              className="fade-img"
              src={imgSrc(shownImage)}
              alt={product.title}
            />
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

          {(showSize || showColor) && (
            <div className="spec-chips">
              {showSize && (
                <div className="spec">
                  <span>Size</span>
                  <span className="spec-value">{product.size}</span>
                </div>
              )}
              {showColor && (
                <div className="spec">
                  <span>{variantList.length > 1 ? "Colors" : "Color"}</span>
                  <span className="spec-value">
                    {variantList.map((v) => (
                      <span className="spec-color" key={v.color}>
                        <ColorDot color={v.color} />
                        {v.color}
                        {v.quantity === 0 ? " (sold out)" : ""}
                      </span>
                    ))}
                  </span>
                </div>
              )}
            </div>
          )}

          <AddToCartButton
            product={product}
            isOwner={isOwner}
            onColorChange={setActiveColor}
          />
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

      <div className="info-sections">
        <details className="info-box" open>
          <summary>About this product</summary>
          <dl className="about-list">
            <div>
              <dt>Category</dt>
              <dd>{product.category}</dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>{product.audience || "Unisex"}</dd>
            </div>
            <div>
              <dt>Condition</dt>
              <dd>{product.condition || "Good"}</dd>
            </div>
            {showSize && (
              <div>
                <dt>Size</dt>
                <dd>{product.size}</dd>
              </div>
            )}
            {showColor && (
              <div>
                <dt>{variantList.length > 1 ? "Colors" : "Color"}</dt>
                <dd>{variantList.map((v) => v.color).join(", ")}</dd>
              </div>
            )}
            <div>
              <dt>Listed on</dt>
              <dd>{new Date(product.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
          {product.description && (
            <p className="about-note">{product.description}</p>
          )}
        </details>

        <details className="info-box">
          <summary>Terms and conditions</summary>
          <ul>
            <li>
              Items are pre-loved unless the condition says New. Please check the
              photo, size and condition before you buy.
            </li>
            <li>
              Size and color are entered by the seller, and colors can look
              different on your screen.
            </li>
            <li>
              Payment is pay on delivery. This is a demo project, so no real
              payment is taken.
            </li>
            <li>
              If an item is not as described, contact the seller as soon as you
              receive it.
            </li>
            <li>An item that has been sold cannot be bought again.</li>
          </ul>
          <p className="terms-note">
            These are sample terms for a demo project.
          </p>
        </details>
      </div>

      <Reviews productId={product._id} />
    </div>
  );
}