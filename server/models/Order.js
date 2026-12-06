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
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
    total: { type: Number, required: true },
    shipping: { name: String, phone: String, address: String },
    status: { type: String, default: "placed" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);