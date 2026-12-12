const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    color: { type: String, required: true, trim: true, maxlength: 40 },
    quantity: { type: Number, default: 1, min: 0 },
    image: { type: String, default: "" }, // used for per-color photos
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    category: { type: String, default: "Other" },
    audience: {
      type: String,
      enum: ["Women", "Men", "Kids", "Unisex"],
      default: "Unisex",
    },
    condition: {
      type: String,
      enum: ["New", "Like new", "Good", "Fair"],
      default: "Good",
    },
    // Several sizes are kept as one text, separated by commas: "S, M, L"
    size: { type: String, default: "", trim: true, maxlength: 100 },
    // Kept for old products: colors stored as one comma-separated text
    color: { type: String, default: "", trim: true, maxlength: 200 },
    // Stock per color
    variants: { type: [variantSchema], default: [] },
    imageUrl: { type: String, default: "" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // With variants, this becomes true only when every color has quantity 0
    sold: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);