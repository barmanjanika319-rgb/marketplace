import { useState } from "react";
import { X } from "lucide-react";
import { COLOR_SUGGESTIONS } from "./categories";

export const splitColors = (value) =>
  String(value || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

// A small colored dot, shown only when the browser understands the color name
export function ColorDot({ color }) {
  const name = String(color).trim().toLowerCase();
  const ok = typeof CSS !== "undefined" && CSS.supports("color", name);
  return ok ? <i className="swatch" style={{ background: name }} /> : null;
}

const MAX_COLORS = 8;

export default function ColorPicker({ value, onChange }) {
  const colors = splitColors(value);
  const [text, setText] = useState("");

  const save = (list) => onChange(list.join(", "));

  function add(raw) {
    const name = String(raw).replace(/,/g, " ").trim().slice(0, 20);
    if (!name || colors.length >= MAX_COLORS) return;
    if (colors.some((c) => c.toLowerCase() === name.toLowerCase())) return;
    save([...colors, name]);
  }

  function commit() {
    add(text);
    setText("");
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !text && colors.length > 0) {
      save(colors.slice(0, -1));
    }
  }

  const left = COLOR_SUGGESTIONS.filter(
    (s) => !colors.some((c) => c.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="color-picker">
      <span className="picker-label">Colors (add one or more)</span>
      <div className="chip-box">
        {colors.map((c) => (
          <span className="chip" key={c}>
            <ColorDot color={c} />
            {c}
            <button
              type="button"
              aria-label={`Remove ${c}`}
              onClick={() => save(colors.filter((x) => x !== c))}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        {colors.length < MAX_COLORS && (
          <input
            value={text}
            maxLength={20}
            placeholder={
              colors.length ? "Add another..." : "Type a color and press Enter"
            }
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={commit}
          />
        )}
      </div>
      {left.length > 0 && colors.length < MAX_COLORS && (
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