import { useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "./AuthContext";
import { SERVER, imgSrc } from "./config";
import { COLOR_SUGGESTIONS } from "./categories";
import { ColorDot } from "./ColorPicker";

const MAX_COLORS = 8;

// Lets a seller add colors, set the stock of each color and add a photo per color
export default function VariantEditor({ value, onChange }) {
  const { token } = useAuth();
  const variants = Array.isArray(value) ? value : [];
  const [text, setText] = useState("");
  const [uploadingColor, setUploadingColor] = useState("");
  const [uploadError, setUploadError] = useState("");

  function add(raw) {
    const name = String(raw).replace(/,/g, " ").trim().slice(0, 20);
    if (!name || variants.length >= MAX_COLORS) return;
    if (variants.some((v) => v.color.toLowerCase() === name.toLowerCase())) {
      return;
    }
    onChange([...variants, { color: name, quantity: 1, image: "" }]);
  }

  function commit() {
    add(text);
    setText("");
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    }
  }

  function setQuantity(color, raw) {
    const quantity =
      raw === "" ? "" : Math.max(0, Math.floor(Number(raw) || 0));
    onChange(variants.map((v) => (v.color === color ? { ...v, quantity } : v)));
  }

  function removeColor(color) {
    onChange(variants.filter((v) => v.color !== color));
  }

  async function uploadPhoto(color, e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setUploadError("");
    setUploadingColor(color);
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
      onChange(
        variants.map((v) =>
          v.color === color ? { ...v, image: data.imageUrl } : v
        )
      );
    } catch (err) {
      setUploadError(`${color}: ${err.message}`);
    } finally {
      setUploadingColor("");
    }
  }

  function removePhoto(color) {
    onChange(variants.map((v) => (v.color === color ? { ...v, image: "" } : v)));
  }

  const left = COLOR_SUGGESTIONS.filter(
    (s) => !variants.some((v) => v.color.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="color-picker">
      <span className="picker-label">Colors, stock and photos</span>

      {variants.map((v) => (
        <div
          key={v.color}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            margin: "8px 0",
            flexWrap: "wrap",
          }}
        >
          <span style={{ flex: 1, minWidth: "90px" }}>
            <ColorDot color={v.color} /> {v.color}
          </span>

          <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            Qty
            <input
              type="number"
              min="0"
              step="1"
              style={{ width: "70px" }}
              value={v.quantity}
              onChange={(e) => setQuantity(v.color, e.target.value)}
            />
          </label>

          {v.image && (
            <img
              src={imgSrc(v.image)}
              alt={`${v.color} preview`}
              style={{
                width: "44px",
                height: "44px",
                objectFit: "cover",
                borderRadius: "6px",
              }}
            />
          )}

          <label style={{ cursor: "pointer", textDecoration: "underline" }}>
            {uploadingColor === v.color
              ? "Uploading..."
              : v.image
              ? "Change photo"
              : "Add photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: "none" }}
              onChange={(e) => uploadPhoto(v.color, e)}
            />
          </label>

          {v.image && (
            <button type="button" onClick={() => removePhoto(v.color)}>
              Remove photo
            </button>
          )}

          <button
            type="button"
            aria-label={`Remove ${v.color}`}
            onClick={() => removeColor(v.color)}
          >
            <X size={14} />
          </button>
        </div>
      ))}

      {uploadError && <p className="error">{uploadError}</p>}

      {variants.length < MAX_COLORS && (
        <input
          value={text}
          maxLength={20}
          placeholder={
            variants.length
              ? "Add another color..."
              : "Type a color and press Enter"
          }
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={commit}
        />
      )}

      {left.length > 0 && variants.length < MAX_COLORS && (
        <div className="suggest-row">
          {left.map((s) => (
            <button type="button" key={s} onClick={() => add(s)}>
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}