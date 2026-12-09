const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const auth = require("../middleware/auth");

const router = express.Router();

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all products (supports search, category, audience and price range)
router.get("/", async (req, res) => {
  try {
    const { search, category, audience, minPrice, maxPrice } = req.query;
    const filter = {};

    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: "i" };
    }
    if (category) {
      filter.category = { $regex: `^${escapeRegex(category)}$`, $options: "i" };
    }
    if (audience) {
      if (String(audience).toLowerCase() === "unisex") {
        // Older products have no audience saved, so they count as unisex
        filter.$or = [{ audience: "Unisex" }, { audience: { $exists: false } }];
      } else {
        filter.audience = {
          $regex: `^${escapeRegex(audience)}$`,
          $options: "i",
        };
      }
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get the logged-in user's own products (must stay above "/:id")
router.get("/mine", auth, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get one product
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a product (login required)
router.post("/", auth, async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
      audience,
      condition,
      size,
      color,
      imageUrl,
    } = req.body;
    const product = await Product.create({
      title,
      description,
      price,
      category,
      audience,
      condition,
      size,
      color,
      imageUrl,
      seller: req.user.id,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a product (only its seller)
router.put("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!product.seller || product.seller.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only edit your own products" });
    }

    const fields = [
      "title",
      "description",
      "price",
      "category",
      "audience",
      "condition",
      "size",
      "color",
      "imageUrl",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a product (only its seller)
router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!product.seller || product.seller.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own products" });
    }
    if (product.sold) {
      return res.status(400).json({ error: "A sold product cannot be deleted" });
    }

    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;