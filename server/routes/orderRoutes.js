const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const auth = require("../middleware/auth");

const router = express.Router();

const STATUSES = ["placed", "shipped", "delivered"];

// Place an order. Prices come from the database, never from the browser.
router.post("/", auth, async (req, res) => {
  const marked = [];
  try {
    const { productIds, shipping } = req.body;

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

    const items = [];
    const unavailable = [];

    for (const id of ids) {
      const product = await Product.findOneAndUpdate(
        { _id: id, sold: { $ne: true }, seller: { $ne: req.user.id } },
        { sold: true },
        { new: true }
      );
      if (product) {
        marked.push(product._id);
        items.push({
          product: product._id,
          title: product.title,
          price: product.price,
          imageUrl: product.imageUrl,
          seller: product.seller,
        });
      } else {
        unavailable.push(id);
      }
    }

    if (unavailable.length > 0) {
      await Product.updateMany({ _id: { $in: marked } }, { sold: false });
      return res.status(409).json({
        error: "Some items are no longer available, or are your own listings.",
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
    if (marked.length > 0) {
      await Product.updateMany({ _id: { $in: marked } }, { sold: false }).catch(
        () => {}
      );
    }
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