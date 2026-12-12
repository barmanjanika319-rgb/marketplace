const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        title: String,
        price: Number,
        imageUrl: String,
        color: { type: String, default: "" },
        size: { type: String, default: "" },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        status: { type: String, default: "placed" },
      },
    ],
    total: { type: Number, required: true },
    shipping: { name: String, phone: String, address: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);