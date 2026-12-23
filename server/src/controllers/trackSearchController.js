// src/controllers/trackSearchController.js
// Admin: phone numbers that were searched on the Track order page.
const mongoose = require("mongoose");
const TrackSearch = require("../models/TrackSearch");
const Order = require("../models/Order");

// Called by the public track endpoint. Never throws, never blocks the answer.
exports.logSearch = (phone, foundCount) => {
  TrackSearch.updateOne(
    { phone },
    {
      $inc: { searchCount: 1 },
      $set: { lastSearchedAt: new Date(), lastFoundCount: foundCount },
      $setOnInsert: { firstSearchedAt: new Date() },
    },
    { upsert: true },
  ).catch((err) => console.error("Track search log failed:", err.message));
};

// GET /api/track-searches (admin) — newest first.
// Each row gets the CURRENT number of orders + latest order status for that
// phone, so numbers that ordered later stop looking like "not found".
exports.list = async (req, res) => {
  try {
    const limit = Math.min(300, parseInt(req.query.limit) || 150);
    const docs = await TrackSearch.find().sort({ lastSearchedAt: -1 }).limit(limit).lean();
    if (docs.length === 0) return res.json([]);

    const rows = await Order.aggregate([
      { $match: { phone: { $in: docs.map((d) => d.phone) } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$phone",
          orders: { $sum: 1 },
          latestStatus: { $first: "$status" },
          latestName: { $first: "$customerName" },
        },
      },
    ]);
    const byPhone = new Map(rows.map((r) => [r._id, r]));

    res.json(
      docs.map((d) => {
        const o = byPhone.get(d.phone);
        return {
          _id: d._id,
          phone: d.phone,
          searchCount: d.searchCount,
          firstSearchedAt: d.firstSearchedAt,
          lastSearchedAt: d.lastSearchedAt,
          contacted: !!d.contacted,
          orders: o?.orders || 0,
          latestStatus: o?.latestStatus || null,
          customerName: o?.latestName || "",
        };
      }),
    );
  } catch (err) {
    console.error("Track search list failed:", err);
    res.status(500).json({ message: "Failed to load track searches" });
  }
};

// PATCH /api/track-searches/:id  { contacted }
exports.update = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    const doc = await TrackSearch.findByIdAndUpdate(
      req.params.id,
      { $set: { contacted: req.body?.contacted === true } },
      { new: true },
    ).lean();
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ _id: doc._id, contacted: doc.contacted });
  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
};

// DELETE /api/track-searches/:id
exports.remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    await TrackSearch.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
};