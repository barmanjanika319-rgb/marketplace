const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Review = require("../models/Review");
const auth = require("../middleware/auth");

const router = express.Router();

const round2 = (n) => Math.round(n * 100) / 100;

// Sales summary for the logged-in seller
router.get("/seller", auth, async (req, res) => {
  try {
    const sellerId = req.user.id;

    // Orders and money
    const orders = await Order.find({ "items.seller": sellerId });
    let soldItems = 0;
    let revenue = 0;
    const status = { placed: 0, shipped: 0, delivered: 0 };
    const monthly = {};
    const recent = [];

    for (const order of orders) {
      for (const item of order.items) {
        if (String(item.seller) !== sellerId) continue;
        soldItems += 1;
        revenue += item.price;
        const s = item.status || "placed";
        status[s] = (status[s] || 0) + 1;
        const key = order.createdAt.toISOString().slice(0, 7);
        monthly[key] = (monthly[key] || 0) + item.price;
        recent.push({
          product: item.product,
          title: item.title,
          price: item.price,
          imageUrl: item.imageUrl,
          status: s,
          createdAt: order.createdAt,
        });
      }
    }

    recent.sort((a, b) => b.createdAt - a.createdAt);

    // Last 6 months, oldest first
    const months = [];
    const now = new Date();
    for (let k = 5; k >= 0; k--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k, 1));
      const key = d.toISOString().slice(0, 7);
      months.push({ month: key, revenue: round2(monthly[key] || 0) });
    }

    // Listings
    const products = await Product.find({ seller: sellerId }).select("_id sold");
    const activeListings = products.filter((p) => !p.sold).length;
    const soldListings = products.length - activeListings;

    // Ratings on this seller's products
    const reviews = await Review.find({
      product: { $in: products.map((p) => p._id) },
    }).select("rating");
    const reviewCount = reviews.length;
    const average = reviewCount
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviewCount) * 10) / 10
      : 0;

    res.json({
      revenue: round2(revenue),
      soldItems,
      activeListings,
      soldListings,
      status,
      months,
      recent: recent.slice(0, 5),
      rating: { average, count: reviewCount },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;