// src/controllers/orders/updateOrder.js
// Admin edits: status, items, merge, advance payment.
const Order = require("../../models/Order");
const Product = require("../../models/Product");
const { invalidateCache } = require("../../utils/cache");
const { sendSMS, SMS_MESSAGES } = require("../../services/smsService");
const mongoose = require("mongoose");
const { sizeExtra: extraForSize } = require("../../utils/sizes");
const { comboSelection } = require("../../utils/combo");

// ✅ Update order status + send SMS (only for statuses that have a message)
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!Order.STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );

    if (!order) return res.status(404).json({ message: "Order not found" });

    invalidateCache("orders:");
    invalidateCache(`track:${order.phone}`);

    // SMS only when a message exists for that status (Cancelled: no SMS)
    if (SMS_MESSAGES[status]) {
      const message = SMS_MESSAGES[status](
        order.customerName,
        order.totalPrice,
        order.phone,
        order.advancePaid || 0,
      );
      sendSMS(order.phone, message);
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Builds one order item from a product + the admin's choices, with the same
// checks and DB prices as createOrder. Returns { item, isPreorder } or
// { status, error }.
async function buildItem(input) {
  const {
    productId,
    quantity,
    size,
    comboSizes,
    uclPatch = false,
    customName,
    customNumber,
  } = input || {};

  if (
    !productId ||
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 20 ||
    typeof uclPatch !== "boolean"
  ) {
    return { status: 400, error: "Invalid product or quantity" };
  }

  const product = await Product.findById(productId);
  if (!product) return { status: 404, error: "Product not found" };

  const isPreorder = product.availability === "preorder";
  if (!isPreorder && quantity > product.stock) {
    return { status: 400, error: `Insufficient stock for ${product.name}` };
  }

  // a combo has one size per jersey and no add-ons
  let comboSel = null;
  if (product.isCombo) {
    if (uclPatch || customName || customNumber) {
      return { status: 400, error: `Add-ons are not available for ${product.name}` };
    }
    comboSel = comboSelection(product, comboSizes);
    if (comboSel.error) return { status: 400, error: comboSel.error };
  } else if (size && Array.isArray(product.sizes) && !product.sizes.includes(size)) {
    return { status: 400, error: `Invalid size for ${product.name}` };
  }

  const patch = product.addOns?.uclPatch;
  const printing = product.addOns?.customPrint;

  if (uclPatch && !patch?.enabled) {
    return { status: 400, error: `UCL patch is unavailable for ${product.name}` };
  }

  const hasName = typeof customName === "string" && customName.trim() !== "";
  const hasNumber =
    customNumber !== null &&
    customNumber !== undefined &&
    String(customNumber).trim() !== "";
  if (hasName !== hasNumber) {
    return { status: 400, error: "Custom name and number must be provided together" };
  }
  const wantsPrinting = hasName && hasNumber;
  if (wantsPrinting && !printing?.enabled) {
    return {
      status: 400,
      error: `Custom printing is unavailable for ${product.name}`,
    };
  }

  const basePrice = product.discountedPrice;
  const sizeExtra = comboSel ? comboSel.extra : extraForSize(size);
  const addOnsPrice = (uclPatch ? patch.price : 0) + (wantsPrinting ? printing.price : 0);

  return {
    isPreorder,
    item: {
      productId: product._id.toString(),
      name: product.name,
      image: product.images?.[0] || null,
      size: comboSel ? comboSel.size : size || null,
      combo: comboSel ? comboSel.lines : undefined,
      quantity,
      basePrice,
      sizeExtra,
      uclPatch,
      customName: wantsPrinting ? customName.trim() : null,
      customNumber: wantsPrinting ? String(customNumber).trim() : null,
      addOnsPrice,
      price: basePrice + sizeExtra + addOnsPrice,
    },
  };
}

// ✅ Admin edit: size / quantity / unit price / delivery charge, and add more
// jerseys (addItems). Only before it goes to the courier (Pending, Confirmed
// or Collecting)
exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!["Pending", "Confirmed", "Collecting"].includes(order.status)) {
      return res
        .status(409)
        .json({ message: `A ${order.status} order cannot be edited` });
    }

    const { items, deliveryCharge, addItems } = req.body || {};

    if (items !== undefined) {
      if (!Array.isArray(items) || items.length !== order.items.length) {
        return res.status(400).json({ message: "Items do not match this order" });
      }

      for (let i = 0; i < items.length; i++) {
        const patch = items[i] || {};
        const item = order.items[i];

        // a combo's sizes (one per jersey) cannot be edited here
        const isComboItem = Array.isArray(item.combo) && item.combo.length > 0;
        if (
          patch.size !== undefined &&
          isComboItem &&
          (patch.size || null) !== (item.size || null)
        ) {
          return res.status(400).json({
            message:
              "Sizes of a combo cannot be edited. Cancel this order and create a new one.",
          });
        }

        if (patch.size !== undefined && !isComboItem) {
          const size =
            typeof patch.size === "string" && patch.size.trim()
              ? patch.size.trim()
              : null;
          if (size) {
            const product = mongoose.isValidObjectId(item.productId)
              ? await Product.findById(item.productId).select("sizes name").lean()
              : null;
            if (product?.sizes?.length && !product.sizes.includes(size)) {
              return res.status(400).json({
                message: `Size ${size} is not available for ${product.name}`,
              });
            }
          }
          item.size = size;

          // moving to / from 3XL or 4XL changes the price (unless the admin
          // sends an explicit price below)
          const newExtra = extraForSize(size);
          const oldExtra = item.sizeExtra || 0;
          if (newExtra !== oldExtra) {
            item.sizeExtra = newExtra;
            if (patch.price === undefined) {
              item.price = Math.max(0, item.price + newExtra - oldExtra);
            }
          }
        }

        if (patch.quantity !== undefined) {
          const q = Number(patch.quantity);
          if (!Number.isInteger(q) || q < 1 || q > 20) {
            return res.status(400).json({ message: "Quantity must be 1–20" });
          }
          item.quantity = q;
        }

        if (patch.price !== undefined) {
          const p = Number(patch.price);
          if (!Number.isFinite(p) || p < 0 || p > 100000) {
            return res.status(400).json({ message: "Invalid price" });
          }
          item.price = p;
          item.basePrice = Math.max(
            0,
            p - (item.addOnsPrice || 0) - (item.sizeExtra || 0),
          );
        }
      }
    }

    // drop jerseys the admin removed (items[i].remove === true)
    if (items !== undefined) {
      const drop = new Set();
      items.forEach((p, i) => {
        if (p && p.remove === true) drop.add(i);
      });
      if (drop.size > 0) {
        const adding = Array.isArray(addItems) ? addItems.length : 0;
        if (order.items.length - drop.size + adding < 1) {
          return res
            .status(400)
            .json({ message: "An order needs at least one jersey. Cancel the order instead." });
        }
        for (let i = order.items.length - 1; i >= 0; i--) {
          if (drop.has(i)) order.items.splice(i, 1);
        }
      }
    }

    // add more jerseys to this order (same prices + checks as a new order)
    if (addItems !== undefined) {
      if (!Array.isArray(addItems) || addItems.length === 0 || addItems.length > 10) {
        return res.status(400).json({ message: "Invalid jerseys to add" });
      }
      for (const input of addItems) {
        const built = await buildItem(input);
        if (built.error) {
          return res.status(built.status).json({ message: built.error });
        }
        if (built.isPreorder !== !!order.isPreorder) {
          return res.status(409).json({
            message:
              "Pre-order and in-stock jerseys must be in separate orders",
          });
        }
        order.items.push(built.item);
      }
    }

    if (deliveryCharge !== undefined) {
      const d = Number(deliveryCharge);
      if (!Number.isFinite(d) || d < 0 || d > 1000) {
        return res.status(400).json({ message: "Invalid delivery charge" });
      }
      order.deliveryCharge = d;
    }

    // remember the original total once, for discount tracking
    if (order.originalTotal == null) order.originalTotal = order.totalPrice;

    const itemsTotal = order.items.reduce((s, it) => s + it.price * it.quantity, 0);
    order.totalPrice = itemsTotal + order.deliveryCharge;

    // the customer already paid part of it: the total cannot drop below that
    if ((order.advancePaid || 0) > order.totalPrice) {
      return res.status(409).json({
        message: `Total cannot be lower than the advance already paid (৳${order.advancePaid}). Lower the advance first.`,
      });
    }

    order.edited = true;

    await order.save();

    invalidateCache("orders:");
    invalidateCache(`track:${order.phone}`);

    res.json(order);
  } catch (err) {
    console.error("Update Order Error:", err);
    res.status(500).json({ message: "Failed to update order" });
  }
};

// ✅ Admin: move every jersey of another order (same phone) into this one,
// then cancel the other order. For "the customer ordered twice by mistake".
// Body: { fromId }
exports.mergeOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { fromId } = req.body || {};

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(fromId) ||
      String(fromId) === String(id)
    ) {
      return res.status(400).json({ message: "Invalid order" });
    }

    const [target, source] = await Promise.all([
      Order.findById(id),
      Order.findById(fromId),
    ]);
    if (!target || !source) {
      return res.status(404).json({ message: "Order not found" });
    }

    const EDITABLE = ["Pending", "Confirmed", "Collecting"];
    if (!EDITABLE.includes(target.status) || !EDITABLE.includes(source.status)) {
      return res.status(409).json({
        message: "Only Pending, Confirmed or Collecting orders can be merged",
      });
    }
    if (target.phone !== source.phone) {
      return res
        .status(400)
        .json({ message: "Both orders must have the same phone number" });
    }
    if (!!target.isPreorder !== !!source.isPreorder) {
      return res.status(409).json({
        message: "A pre-order cannot be merged with an in-stock order",
      });
    }
    if ((source.advancePaid || 0) > 0) {
      return res.status(409).json({
        message: `That order has an advance of ৳${source.advancePaid}. Move the advance first, then merge.`,
      });
    }

    for (const it of source.items) target.items.push(it.toObject());

    if (target.originalTotal == null) target.originalTotal = target.totalPrice;
    target.totalPrice =
      target.items.reduce((sum, it) => sum + it.price * it.quantity, 0) +
      target.deliveryCharge;
    target.edited = true;
    await target.save();

    source.status = "Cancelled";
    await source.save();

    invalidateCache("orders:");
    invalidateCache(`track:${target.phone}`);

    res.json({ order: target, cancelled: source });
  } catch (err) {
    console.error("Merge Order Error:", err);
    res.status(500).json({ message: "Failed to merge orders" });
  }
};

// ✅ Admin: record / change the advance payment on an order
// Body: { amount, method?, trxId? }   amount 0 clears it
// Allowed in any status (an advance can arrive after the order is confirmed)
exports.updateAdvance = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const amount = Math.round(Number(req.body?.amount));
    if (!Number.isFinite(amount) || amount < 0 || amount > order.totalPrice) {
      return res.status(400).json({
        message: `Advance must be between ৳0 and ৳${order.totalPrice}`,
      });
    }

    const method = String(req.body?.method || "");
    if (method && !Order.ADVANCE_METHODS.includes(method)) {
      return res.status(400).json({ message: "Invalid payment method" });
    }

    order.advancePaid = amount;
    // clearing the amount clears the details too
    order.advanceMethod = amount > 0 ? method : "";
    order.advanceTrxId =
      amount > 0 ? String(req.body?.trxId || "").trim().slice(0, 40) : "";

    await order.save();

    invalidateCache("orders:");
    invalidateCache(`track:${order.phone}`);

    res.json(order);
  } catch (err) {
    console.error("Update Advance Error:", err);
    res.status(500).json({ message: "Failed to update advance" });
  }
};