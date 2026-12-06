const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Order = require("../models/Order");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// Has this user received (status "delivered") this product?
async function hasDelivered(userId, productId) {
  const order = await Order.findOne({
    buyer: userId,
    items: { $elemMatch: { product: productId, status: "delivered" } },
  });
  return Boolean(order);
}

// All reviews of a product, with the average (public)
router.get("/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const reviews = await Review.find({ product: productId }).sort({
      createdAt: -1,
    });
    const count = reviews.length;
    const average = count
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
      : 0;
    res.json({ reviews, count, average });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Can the logged-in user review this product?
router.get("/eligibility/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const already = await Review.exists({
      product: productId,
      reviewer: req.user.id,
    });
    const delivered = await hasDelivered(req.user.id, productId);
    res.json({
      canReview: delivered && !already,
      alreadyReviewed: Boolean(already),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Write a review (only after the product was delivered to you)
router.post("/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "Invalid product id" });
    }

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim().slice(0, 500);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be from 1 to 5" });
    }

    if (!(await hasDelivered(req.user.id, productId))) {
      return res.status(403).json({
        error: "You can review a product only after it has been delivered to you",
      });
    }

    const user = await User.findById(req.user.id).select("name");

    try {
      const review = await Review.create({
        product: productId,
        reviewer: req.user.id,
        reviewerName: user ? user.name : "User",
        rating,
        comment,
      });
      res.status(201).json(review);
    } catch (err) {
      if (err.code === 11000) {
        return res
          .status(400)
          .json({ error: "You have already reviewed this product" });
      }
      throw err;
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;