const express = require("express");
const mongoose = require("mongoose");
const Favorite = require("../models/Favorite");
const Product = require("../models/Product");
const auth = require("../middleware/auth");

const router = express.Router();

// The logged-in user's saved products
router.get("/", auth, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("product");
    res.json(favorites.map((f) => f.product).filter(Boolean));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save a product
router.post("/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    if (!(await Product.exists({ _id: productId }))) {
      return res.status(404).json({ error: "Product not found" });
    }
    try {
      await Favorite.create({ user: req.user.id, product: productId });
    } catch (err) {
      if (err.code !== 11000) throw err; // already saved is fine
    }
    res.status(201).json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove a saved product
router.delete("/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    await Favorite.deleteOne({ user: req.user.id, product: productId });
    res.json({ saved: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;