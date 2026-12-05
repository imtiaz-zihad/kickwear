// src/controllers/orders/courier.js
// Send an order to the courier and read its status.
const Order = require("../../models/Order");
const { invalidateCache } = require("../../utils/cache");
const mongoose = require("mongoose");
const { orderLabel } = require("../../utils/orderNo");
const { bookParcel, parcelStatus } = require("../../services/steadfast");

// ✅ Admin: send this order to the courier (Steadfast) and mark it Shipped
const COURIER_BOOKABLE = ["Confirmed", "Collecting"];

// What the rider / packer should know about the jerseys.
// Plain text only (commas, numbers, colons): Steadfast strips ; { } < > $ and
// odd symbols can show up wrong on their side.
const courierNote = (order) => {
  const parts = order.items.map((i, n) => {
    const size = i.size || order.size;
    const print = [i.customName, i.customNumber].filter(Boolean).join(" ");
    const detail = [
      i.name,
      size && `Size ${size}`,
      `Qty ${i.quantity}`,
      i.uclPatch && "UCL patch",
      print && `Print: ${print}`,
    ]
      .filter(Boolean)
      .join(", ");
    return `${n + 1}) ${detail}.`;
  });
  if ((order.advancePaid || 0) > 0) parts.push(`Advance paid: ${order.advancePaid}.`);
  return parts.join(" ").slice(0, 480);
};

exports.bookCourier = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findById(id).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.courier?.consignmentId) {
      return res.status(409).json({ message: "This order was already sent to the courier" });
    }
    if (!COURIER_BOOKABLE.includes(order.status)) {
      return res.status(400).json({
        message: `Only Confirmed or Collecting orders can be sent (this one is ${order.status})`,
      });
    }

    // customer pays the rest on delivery (advance already received)
    const cod = Math.max(0, order.totalPrice - (order.advancePaid || 0));

    let parcel;
    try {
      parcel = await bookParcel({
        invoice: order.orderNo ? orderLabel(order) : String(order._id),
        name: order.customerName,
        phone: order.phone,
        address:
          order.deliveryArea === "dhaka" && !/dhaka|ঢাকা/i.test(order.address || "")
            ? `${order.address}, Dhaka`
            : order.address,
        cod,
        note: courierNote(order),
      });
    } catch (err) {
      return res.status(err.status || 502).json({ message: err.message });
    }

    try {
      const updated = await Order.findByIdAndUpdate(
        id,
        {
          $set: {
            courier: { provider: "steadfast", ...parcel, bookedAt: new Date(), syncedAt: new Date() },
            status: "Shipped",
          },
        },
        { returnDocument: "after" },
      ).lean();

      invalidateCache("orders:");
      invalidateCache(`track:${order.phone}`);
      res.json(updated);
    } catch (err) {
      // the parcel exists at the courier but we could not save it: never lose the id
      console.error("Courier saved at Steadfast but not in DB:", id, parcel, err);
      res.status(500).json({
        message: `Parcel booked (consignment ${parcel.consignmentId}, tracking ${parcel.trackingCode}) but saving failed. Note these down.`,
      });
    }
  } catch (err) {
    console.error("Book Courier Error:", err);
    res.status(500).json({ message: "Failed to send the order to the courier" });
  }
};

// ✅ Admin: read the courier's current status for one order
exports.syncCourier = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findById(id).select("phone courier").lean();
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (!order.courier?.consignmentId) {
      return res.status(400).json({ message: "This order has not been sent to the courier" });
    }

    let status;
    try {
      status = await parcelStatus(order.courier.consignmentId);
    } catch (err) {
      return res.status(err.status || 502).json({ message: err.message });
    }

    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: { "courier.status": status, "courier.syncedAt": new Date() } },
      { returnDocument: "after" },
    ).lean();

    invalidateCache("orders:");
    res.json(updated);
  } catch (err) {
    console.error("Sync Courier Error:", err);
    res.status(500).json({ message: "Failed to read the courier status" });
  }
};