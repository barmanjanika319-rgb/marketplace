import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Palette, Sparkles, Wallet } from "lucide-react";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import {
  AUDIENCES,
  CATEGORIES,
  CONDITIONS,
  SIZE_SUGGESTIONS,
} from "../categories";
import AddToCartButton from "../AddToCartButton";
import { splitColors } from "../ColorPicker";
import VariantEditor from "../VariantEditor";
import Reviews from "../Reviews";
import "../ProductDetail.css";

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
  // The color the buyer clicked (swatch or thumbnail)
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
  const activeKey = activeVariant && activeVariant.image ? activeColor : "";

  // Thumbnail rail: the main photo first, then one photo per color
  const thumbs = [];
  if (product.imageUrl) {
    thumbs.push({ key: "", label: "Main", image: product.imageUrl });
  }
  variantList.forEach((v) => {
    if (v.image) thumbs.push({ key: v.color, label: v.color, image: v.image });
  });
  const showRail = thumbs.length > 1;

  return (
    <div className="page detail pd">
      <div className={`pd-card ${showRail ? "" : "no-rail"}`}>
        {showRail && (
          <div className="pd-rail">
            <span className="pd-rail-title">{product.category}</span>
            {thumbs.map((t) => (
              <button
                type="button"
                key={t.key || "main"}
                className={`pd-thumb ${activeKey === t.key ? "on" : ""}`}
                onClick={() => setActiveColor(t.key)}
                aria-label={`Show ${t.label} photo`}
              >
                <img src={imgSrc(t.image)} alt="" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="pd-stage">
          {shownImage ? (
            <img
              key={shownImage}
              className="fade-img"
              src={imgSrc(shownImage)}
              alt={product.title}
            />
          ) : (
            <span className="pd-noimg">No image</span>
          )}
        </div>

        <div className="pd-info">
          <nav className="pd-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to={`/?category=${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
            <span>/</span>
            <Link
              to={`/?audience=${encodeURIComponent(product.audience || "Unisex")}`}
            >
              {product.audience || "Unisex"}
            </Link>
          </nav>

          <h1>{product.title}</h1>
          <p className="pd-price">${product.price}</p>
          {product.description && (
            <p className="pd-desc">{product.description}</p>
          )}

          <AddToCartButton
            product={product}
            isOwner={isOwner}
            color={activeColor}
            onColorChange={setActiveColor}
          >
            {showSize && (
              <div className="pd-group">
                <span className="pd-label">Size</span>
                <span className="pd-size">{product.size}</span>
              </div>
            )}
          </AddToCartButton>

          {isOwner && showColor && (
            <p className="pd-stock">
              Stock:{" "}
              {variantList.map((v) => `${v.color} ${v.quantity}`).join(" · ")}
            </p>
          )}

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

        <div className="pd-trust">
          <div className="pd-trust-item">
            <span className="pd-trust-icon">
              <Sparkles size={20} strokeWidth={1.5} />
            </span>
            <div>
              <strong>Condition</strong>
              <span>{product.condition || "Good"}</span>
            </div>
          </div>
          <div className="pd-trust-item">
            <span className="pd-trust-icon">
              <Wallet size={20} strokeWidth={1.5} />
            </span>
            <div>
              <strong>Pay on delivery</strong>
              <span>No online payment needed</span>
            </div>
          </div>
          <div className="pd-trust-item">
            <span className="pd-trust-icon">
              <Palette size={20} strokeWidth={1.5} />
            </span>
            <div>
              <strong>Real colors</strong>
              <span>Can look different on screen</span>
            </div>
          </div>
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