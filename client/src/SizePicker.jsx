import { useState } from "react";
import { X } from "lucide-react";
import { SIZE_SUGGESTIONS } from "./categories";

export const splitSizes = (value) =>
  String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const MAX_SIZES = 8;

// Lets a seller add one or more sizes (S, M, L ...) as small chips
export default function SizePicker({ value, onChange }) {
  const sizes = splitSizes(value);
  const [text, setText] = useState("");

  const save = (list) => onChange(list.join(", "));

  function add(raw) {
    const name = String(raw).replace(/,/g, " ").trim().slice(0, 10);
    if (!name || sizes.length >= MAX_SIZES) return;
    if (sizes.some((s) => s.toLowerCase() === name.toLowerCase())) return;
    save([...sizes, name]);
  }

  function commit() {
    add(text);
    setText("");
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !text && sizes.length > 0) {
      save(sizes.slice(0, -1));
    }
  }

  const left = SIZE_SUGGESTIONS.filter(
    (s) => !sizes.some((c) => c.toLowerCase() === String(s).toLowerCase())
  );

  return (
    <div className="color-picker">
      <span className="picker-label">Sizes (add one or more)</span>
      <div className="chip-box">
        {sizes.map((s) => (
          <span className="chip" key={s}>
            {s}
            <button
              type="button"
              aria-label={`Remove ${s}`}
              onClick={() => save(sizes.filter((x) => x !== s))}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        {sizes.length < MAX_SIZES && (
          <input
            value={text}
            maxLength={10}
            placeholder={
              sizes.length ? "Add another..." : "Type a size and press Enter"
            }
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={commit}
          />
        )}
      </div>
      {left.length > 0 && sizes.length < MAX_SIZES && (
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