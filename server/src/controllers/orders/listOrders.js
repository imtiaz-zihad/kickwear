// src/controllers/orders/listOrders.js
// Read orders: public tracking, customer history, admin list.
const Order = require("../../models/Order");
const { getCache, setCache } = require("../../utils/cache");
const mongoose = require("mongoose");
const { logSearch } = require("../trackSearchController");

const CACHE_TTL = {
  ORDER_LIST: 100,
  TRACK_ORDER: 30,
};

// Public tracking must not leak personal or internal data: only a masked
// name (first 3 letters), the delivery area, and what the customer needs to follow the order.
const maskName = (full = "") => {
  const chars = Array.from(String(full).trim());
  return chars.length <= 3 ? chars.join("") : `${chars.slice(0, 3).join("")}***`;
};

const publicOrder = (o) => ({
  _id: o._id,
  orderNo: o.orderNo,
  customerName: maskName(o.customerName),
  deliveryArea: o.deliveryArea,
  items: (o.items || []).map((i) => ({
    productId: i.productId,
    name: i.name,
    image: i.image,
    size: i.size,
    combo: i.combo,
    quantity: i.quantity,
    basePrice: i.basePrice,
    sizeExtra: i.sizeExtra,
    uclPatch: i.uclPatch,
    customName: i.customName,
    customNumber: i.customNumber,
    addOnsPrice: i.addOnsPrice,
    price: i.price,
  })),
  size: o.size,
  totalPrice: o.totalPrice,
  deliveryCharge: o.deliveryCharge,
  advancePaid: o.advancePaid,
  status: o.status,
  isPreorder: o.isPreorder,
  preorderNote: o.preorderNote,
  trackingCode: o.courier?.trackingCode || undefined,
  createdAt: o.createdAt,
});

// ✅ Track order by phone (public)
exports.trackOrder = async (req, res) => {
  try {
    const { phone } = req.params;

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return res.status(400).json({ message: "Invalid phone number" });
    }

    const cacheKey = `track:${phone}`;
    // remember this number for the admin (also on cached answers)
    const cached = getCache(cacheKey);
    if (cached) {
      logSearch(phone, cached.length);
      return res.json(cached);
    }

    const orders = (await Order.find({ phone }).sort({ createdAt: -1 }).lean()).map(
      publicOrder,
    );
    logSearch(phone, orders.length);

    setCache(cacheKey, orders, CACHE_TTL.TRACK_ORDER);
    res.json(orders);
  } catch (err) {
    console.error("Track Order Error:", err);
    res.status(500).json({ message: "Could not load your orders" });
  }
};

// ✅ Admin: how many orders this phone placed before, by outcome.
// GET /orders/history/:phone?exclude=<orderId>
exports.customerHistory = async (req, res) => {
  try {
    const { phone } = req.params;
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return res.status(400).json({ message: "Invalid phone number" });
    }

    const match = { phone };
    const { exclude } = req.query;
    if (exclude && mongoose.isValidObjectId(String(exclude))) {
      match._id = { $ne: new mongoose.Types.ObjectId(String(exclude)) };
    }

    const rows = await Order.aggregate([
      { $match: match },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const by = Object.fromEntries(rows.map((r) => [r._id, r.count]));
    const delivered = by.Delivered || 0;
    const cancelled = by.Cancelled || 0;
    const total = rows.reduce((s, r) => s + r.count, 0);

    res.json({ total, delivered, cancelled, open: total - delivered - cancelled });
  } catch (err) {
    console.error("Customer History Error:", err);
    res.status(500).json({ message: "Failed to load customer history" });
  }
};

// ✅ Get all orders (admin)
// Query: page, limit, status, preorder=true|false
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 50, status, preorder, since } = req.query;
    const noCache = req.query.noCache === "true";

    const cacheKey = `orders:${JSON.stringify(req.query)}`;

    if (!noCache) {
      const cached = getCache(cacheKey);
      if (cached) return res.json(cached);
    }

    const query = {};
    if (status) query.status = status;
    // since=<ISO date> → only orders created after it (new-order badge)
    if (since) {
      const d = new Date(String(since));
      if (!Number.isNaN(d.getTime())) query.createdAt = { $gt: d };
    }
    if (preorder === "true") query.isPreorder = true;
    else if (preorder === "false") query.isPreorder = { $ne: true };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [data, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Order.countDocuments(query),
    ]);

    const result = { total, page: parseInt(page), data };
    setCache(cacheKey, result, CACHE_TTL.ORDER_LIST);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};