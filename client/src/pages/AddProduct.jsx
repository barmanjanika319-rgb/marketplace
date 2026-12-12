import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import {
  AUDIENCES,
  CATEGORIES,
  CONDITIONS,
  SIZE_SUGGESTIONS,
} from "../categories";
import VariantEditor from "../VariantEditor";

export default function AddProduct() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Clothes");
  const [audience, setAudience] = useState("Unisex");
  const [condition, setCondition] = useState("Good");
  const [size, setSize] = useState("");
  const [variants, setVariants] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" />;

  const isClothes = category === "Clothes";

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
      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const cleanVariants = isClothes
        ? variants.map((v) => ({
            color: v.color,
            quantity: Number(v.quantity) || 0,
            image: v.image || "",
          }))
        : [];
      const res = await fetch(`${SERVER}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          price: Number(price),
          category,
          audience,
          condition,
          size: isClothes ? size.trim() : "",
          color: cleanVariants.map((v) => v.color).join(", "),
          variants: cleanVariants,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add product");
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page narrow">
      <h1>Sell an item</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <label className="file-label">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="file-label">
          Who is it for?
          <select value={audience} onChange={(e) => setAudience(e.target.value)}>
            {AUDIENCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <label className="file-label">
          Condition
          <select value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        {isClothes && (
          <>
            <label className="file-label">
              Size
              <input
                list="size-options"
                maxLength={40}
                placeholder="Pick or type a size, e.g. M"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </label>
            <datalist id="size-options">
              {SIZE_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>

            <VariantEditor value={variants} onChange={setVariants} />
          </>
        )}

        <label className="file-label">
          Photo (JPG, PNG or WEBP, up to 5 MB)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
          />
        </label>
        {uploading && <p>Uploading...</p>}
        {imageUrl && (
          <img className="preview" src={imgSrc(imageUrl)} alt="Preview" />
        )}

        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy || uploading}>
          {busy ? "Saving..." : "Add product"}
        </button>
      </form>
    </div>
  );
}