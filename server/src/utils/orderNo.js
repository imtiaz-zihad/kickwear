// src/utils/orderNo.js
// Friendly order numbers: KW10100, KW10101, ...
const Counter = require("../models/Counter");

const PREFIX = "KW";
const FIRST_ORDER_NO = 1000;

// Next free number. findOneAndUpdate with $inc is atomic, so it is safe
// even when many orders arrive at the same moment.
async function nextOrderNo() {
  const c = await Counter.findOneAndUpdate(
    { _id: "order" },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return FIRST_ORDER_NO - 1 + c.seq;
}

// What people see. Old orders without a number keep their short id.
const orderLabel = (order) =>
  order && order.orderNo
    ? `${PREFIX}${order.orderNo}`
    : String(order?._id || "").slice(-6).toUpperCase();

module.exports = { nextOrderNo, orderLabel, PREFIX, FIRST_ORDER_NO };