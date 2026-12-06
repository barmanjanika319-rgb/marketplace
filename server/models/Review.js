const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewerName: { type: String, default: "User" },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

// One review per person per product
reviewSchema.index({ product: 1, reviewer: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);