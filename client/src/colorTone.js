// Soft, muted shades for common color names, so swatches look calm and tasteful
// instead of the harsh pure CSS colors. Change any value here to taste.
const TONES = {
  black: "#2b2b30",
  charcoal: "#3a3a40",
  white: "#f4f1ec",
  "off white": "#f1ece2",
  ivory: "#f3eee2",
  cream: "#efe6d2",
  beige: "#d8c7ab",
  tan: "#c2a584",
  khaki: "#b8ad86",
  brown: "#8b6b55",
  camel: "#b98f62",
  gray: "#a3a3a8",
  grey: "#a3a3a8",
  silver: "#c4c4c8",
  gold: "#c9a95c",

  red: "#b5524c",
  maroon: "#6f2f3a",
  burgundy: "#6f2f3a",
  wine: "#6f2f3a",
  coral: "#dd8f84",
  pink: "#e3b5b8",
  rose: "#d4a0a7",
  peach: "#efc3a8",
  orange: "#d49a6a",
  rust: "#b0673f",
  terracotta: "#c4825a",
  yellow: "#e2c97e",
  mustard: "#cfae5c",

  green: "#8fa68b",
  sage: "#a3b59a",
  olive: "#8a8a5c",
  "olive green": "#8a8a5c",
  mint: "#b9d3c0",
  teal: "#6f9c9a",
  turquoise: "#7fb7b0",
  cyan: "#8fc0c4",

  blue: "#7d96b5",
  "sky blue": "#a9c4d9",
  "baby blue": "#bcd2e4",
  navy: "#2f3e5c",
  "navy blue": "#2f3e5c",

  purple: "#9a86a8",
  violet: "#8e78a6",
  lavender: "#b9aed0",
  lilac: "#c9bcd8",
  magenta: "#b0668f",
};

// Returns a CSS color for a color name, or "" if the name is not understood
export function toneColor(input) {
  const name = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (!name) return "";

  if (TONES[name]) return TONES[name];

  // Names like "light blue" or "dark green": use the last word as the base
  const parts = name.split(" ");
  const base = TONES[parts[parts.length - 1]];
  if (base && parts.length > 1) {
    const mod = parts[0];
    if (mod === "light" || mod === "pastel") {
      return `color-mix(in srgb, ${base} 65%, white)`;
    }
    if (mod === "dark" || mod === "deep") {
      return `color-mix(in srgb, ${base} 70%, black)`;
    }
    return base;
  }

  // Any other valid CSS color: soften it a little
  if (typeof CSS !== "undefined" && CSS.supports("color", name)) {
    const soft = `color-mix(in srgb, ${name} 70%, #d9d9de)`;
    return CSS.supports("color", soft) ? soft : name;
  }

  return "";
}