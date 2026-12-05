// src/controllers/orders/risk.js
// Steadfast customer-risk checks.
const Order = require("../../models/Order");
const { invalidateCache } = require("../../utils/cache");
const mongoose = require("mongoose");
const { checkCustomer, inspectCustomer, isConfigured } = require("../../services/steadfast");

// ✅ Admin: re-check one order's customer on Steadfast (and save the result)
exports.refreshRisk = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }
    if (!isConfigured()) {
      return res.status(503).json({ message: "Steadfast keys are not set on the server" });
    }

    const order = await Order.findById(id).select("phone").lean();
    if (!order) return res.status(404).json({ message: "Order not found" });

    const risk = await checkCustomer(order.phone, { force: true });
    if (!risk) {
      return res
        .status(502)
        .json({ message: "Steadfast check failed. Try again in a few minutes." });
    }

    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: { risk } },
      { returnDocument: "after" },
    ).lean();
    invalidateCache("orders:");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ Admin debug: the real Steadfast answer for any phone + how we read it
exports.inspectRisk = async (req, res) => {
  const { phone } = req.params;
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    return res.status(400).json({ message: "Invalid phone number" });
  }
  try {
    res.json(await inspectCustomer(phone));
  } catch (err) {
    res.status(err.status || err.response?.status || 502).json({
      message: err.message,
      steadfast: err.response?.data ?? null,
    });
  }
};