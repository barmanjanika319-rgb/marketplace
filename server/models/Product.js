const mongoose = require("mongoose");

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
    size: { type: String, default: "", trim: true, maxlength: 40 },
    // Several colors are kept as one text, separated by commas: "Black, White, Red"
    color: { type: String, default: "", trim: true, maxlength: 200 },
    imageUrl: { type: String, default: "" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    sold: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);