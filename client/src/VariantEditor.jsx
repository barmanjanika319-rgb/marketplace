import { useState } from "react";
import { X } from "lucide-react";
import { COLOR_SUGGESTIONS } from "./categories";
import { ColorDot } from "./ColorPicker";

const MAX_COLORS = 8;

// Lets a seller add colors and set the stock (quantity) of each color
export default function VariantEditor({ value, onChange }) {
  const variants = Array.isArray(value) ? value : [];
  const [text, setText] = useState("");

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

  const left = COLOR_SUGGESTIONS.filter(
    (s) => !variants.some((v) => v.color.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="color-picker">
      <span className="picker-label">Colors and stock</span>

      {variants.map((v) => (
        <div
          key={v.color}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            margin: "6px 0",
          }}
        >
          <span style={{ flex: 1 }}>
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
          <button
            type="button"
            aria-label={`Remove ${v.color}`}
            onClick={() => removeColor(v.color)}
          >
            <X size={14} />
          </button>
        </div>
      ))}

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