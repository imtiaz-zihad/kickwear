// One-time: give every OLD order a number (KW10100, KW10101 ...), oldest first.
// New orders get their number automatically.
//
// Run from the server folder:
//   node scripts/backfillOrderNumbers.js          -> preview only (changes nothing)
//   node scripts/backfillOrderNumbers.js --apply  -> really updates the database
require("dotenv").config();
const mongoose = require("mongoose");
const Order = require("../src/models/Order");
const { nextOrderNo, PREFIX } = require("../src/utils/orderNo");

const apply = process.argv.includes("--apply");

(async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGO_URI (or MONGODB_URI) in server/.env");
  await mongoose.connect(uri);

  const orders = await Order.find({ orderNo: { $exists: false } })
    .sort({ createdAt: 1, _id: 1 })
    .select("_id createdAt customerName")
    .lean();

  console.log(`${orders.length} order(s) have no number yet.`);

  if (!apply) {
    console.log("\nPreview only. The first ones would get:");
    orders.slice(0, 5).forEach((o, i) =>
      console.log(`  ${o.customerName}  ${String(o._id).slice(-6).toUpperCase()}  ->  ${PREFIX}(next + ${i})`),
    );
    console.log("\nRun again with --apply to update.");
  } else {
    for (const o of orders) {
      const orderNo = await nextOrderNo();
      await Order.updateOne({ _id: o._id }, { $set: { orderNo } });
    }
    console.log(`Done: ${orders.length} order(s) numbered.`);
  }

  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});