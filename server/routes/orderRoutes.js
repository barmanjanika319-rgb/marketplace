const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const auth = require("../middleware/auth");

const router = express.Router();

const STATUSES = ["placed", "shipped", "delivered"];

const splitColors = (value) =>
  String(value || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

const splitSizes = (value) =>
  String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// Undo the stock changes made so far (used when an order fails half way)
const rollback = async (marked) => {
  for (const m of marked) {
    try {
      if (m.variantColor) {
        await Product.updateOne(
          { _id: m.id, "variants.color": m.variantColor },
          { $inc: { "variants.$.quantity": 1 }, $set: { sold: false } }
        );
      } else {
        await Product.updateOne({ _id: m.id }, { sold: false });
      }
    } catch (e) {
      // ignore, nothing more we can do here
    }
  }
};

// Place an order. Prices come from the database, never from the browser.
router.post("/", auth, async (req, res) => {
  const marked = [];
  try {
    const { productIds, shipping } = req.body;
    const colors =
      req.body.colors && typeof req.body.colors === "object"
        ? req.body.colors
        : {};
    const sizes =
      req.body.sizes && typeof req.body.sizes === "object"
        ? req.body.sizes
        : {};

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ error: "Your cart is empty" });
    }
    const ids = [...new Set(productIds.map(String))];
    if (ids.length > 50 || !ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ error: "Invalid cart" });
    }

    const name = String((shipping && shipping.name) || "").trim();
    const phone = String((shipping && shipping.phone) || "").trim();
    const address = String((shipping && shipping.address) || "").trim();
    if (!name || !phone || !address) {
      return res
        .status(400)
        .json({ error: "Name, phone and address are required" });
    }

    // Work out the chosen color and size of every item before any stock is changed
    const chosen = {};
    const chosenSize = {};
    const usesVariants = {};
    const found = await Product.find({ _id: { $in: ids } }).select(
      "title color size category variants"
    );
    for (const p of found) {
      const key = String(p._id);
      const hasVariants = p.variants && p.variants.length > 0;
      usesVariants[key] = hasVariants;

      // Color
      let options;
      if (hasVariants) {
        options = p.variants.map((v) => v.color);
      } else {
        options = p.category === "Clothes" ? splitColors(p.color) : [];
      }

      const pick = String(colors[key] || "")
        .trim()
        .toLowerCase();
      if (options.length === 0) {
        chosen[key] = "";
      } else if (options.length === 1) {
        chosen[key] = options[0];
      } else {
        const match = options.find((o) => o.toLowerCase() === pick);
        if (!match) {
          return res
            .status(400)
            .json({ error: `Please choose a color for "${p.title}"` });
        }
        chosen[key] = match;
      }

      // Size: must be one of the sizes the seller listed
      const sizeOptions =
        p.category === "Clothes" ? splitSizes(p.size) : [];
      const sizePick = String(sizes[key] || "")
        .trim()
        .toLowerCase();
      if (sizeOptions.length === 0) {
        chosenSize[key] = "";
      } else if (sizeOptions.length === 1) {
        chosenSize[key] = sizeOptions[0];
      } else {
        const sizeMatch = sizeOptions.find((o) => o.toLowerCase() === sizePick);
        if (!sizeMatch) {
          return res
            .status(400)
            .json({ error: `Please choose a size for "${p.title}"` });
        }
        chosenSize[key] = sizeMatch;
      }
    }

    const items = [];
    const unavailable = [];

    for (const id of ids) {
      let product = null;
      let variantColor = "";

      if (usesVariants[id]) {
        // Take one unit from the chosen color only, and only if it is in stock
        variantColor = chosen[id];
        product = await Product.findOneAndUpdate(
          {
            _id: id,
            seller: { $ne: req.user.id },
            variants: {
              $elemMatch: { color: variantColor, quantity: { $gte: 1 } },
            },
          },
          { $inc: { "variants.$.quantity": -1 } },
          { new: true }
        );
        if (product) {
          marked.push({ id: product._id, variantColor });
          // The product is sold out only when every color is at zero
          if (product.variants.every((v) => v.quantity === 0)) {
            await Product.updateOne({ _id: product._id }, { sold: true });
          }
        }
      } else {
        // Old products without variants: one item, marked sold as before
        product = await Product.findOneAndUpdate(
          { _id: id, sold: { $ne: true }, seller: { $ne: req.user.id } },
          { sold: true },
          { new: true }
        );
        if (product) {
          marked.push({ id: product._id, variantColor: "" });
        }
      }

      if (product) {
        const variant = variantColor
          ? product.variants.find((v) => v.color === variantColor)
          : null;
        items.push({
          product: product._id,
          title: product.title,
          price: product.price,
          imageUrl: (variant && variant.image) || product.imageUrl,
          seller: product.seller,
          color: chosen[String(product._id)] || "",
          size: chosenSize[String(product._id)] || "",
        });
      } else {
        unavailable.push(id);
      }
    }

    if (unavailable.length > 0) {
      await rollback(marked);
      return res.status(409).json({
        error:
          "Some items are no longer available in that color, or are your own listings.",
        unavailable,
      });
    }

    const total =
      Math.round(items.reduce((sum, i) => sum + i.price, 0) * 100) / 100;

    const order = await Order.create({
      buyer: req.user.id,
      items,
      total,
      shipping: { name, phone, address },
    });

    res.status(201).json(order);
  } catch (err) {
    await rollback(marked);
    res.status(500).json({ error: err.message });
  }
});

// The logged-in user's own orders (as a buyer)
router.get("/mine", auth, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Orders that contain the logged-in user's products (as a seller)
router.get("/received", auth, async (req, res) => {
  try {
    const orders = await Order.find({ "items.seller": req.user.id }).sort({
      createdAt: -1,
    });

    const result = orders.map((o) => ({
      _id: o._id,
      createdAt: o.createdAt,
      shipping: o.shipping,
      items: o.items
        .filter((i) => String(i.seller) === req.user.id)
        .map((i) => ({
          product: i.product,
          title: i.title,
          price: i.price,
          imageUrl: i.imageUrl,
          status: i.status || "placed",
          color: i.color || "",
          size: i.size || "",
        })),
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// A seller changes the status of their own item in an order
router.patch("/:orderId/items/:productId/status", auth, async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    if (
      !mongoose.isValidObjectId(orderId) ||
      !mongoose.isValidObjectId(productId)
    ) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const item = order.items.find((i) => String(i.product) === productId);
    if (!item) {
      return res.status(404).json({ error: "Item not found in this order" });
    }
    if (!item.seller || String(item.seller) !== req.user.id) {
      return res
        .status(403)
        .json({ error: "You can only update your own items" });
    }

    item.status = status;
    await order.save();
    res.json({ status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;