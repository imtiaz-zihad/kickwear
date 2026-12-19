// src/controllers/orders/createOrder.js
// Create an order (customers and admin).
const Order = require("../../models/Order");
const Product = require("../../models/Product");
const { invalidateCache } = require("../../utils/cache");
const mongoose = require("mongoose");
const { sendPurchase } = require("../../services/metaCapi");
const { sizeExtra: extraForSize } = require("../../utils/sizes");
const { comboSelection } = require("../../utils/combo");
const { notifyNewOrder } = require("../../services/notify");
const { nextOrderNo } = require("../../utils/orderNo");
const { checkCustomer } = require("../../services/steadfast");

// Looks up the customer on Steadfast and saves the result on the order.
// Returns the risk, or null if it could not be checked.
async function attachRisk(order) {
  const risk = await checkCustomer(order.phone);
  if (!risk) return null;
  await Order.updateOne({ _id: order._id }, { $set: { risk } });
  invalidateCache("orders:");
  return risk;
}

// Channels an admin may tag a manually created order with
const ADMIN_SOURCES = ["messenger", "whatsapp", "instagram", "phone"];

// Used by POST /orders (public) and POST /orders/admin-create (admin).
// The admin route sets req.adminCreated = true.
exports.createOrder = async (req, res) => {
  try {
    const { customerName, phone, address, deliveryArea, items } = req.body;

    // 1. Validate required fields
    if (
      !customerName?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !deliveryArea ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const normalizedPhone = phone.trim();

    if (!/^01[3-9]\d{8}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Invalid Bangladeshi phone number",
      });
    }

    if (!["dhaka", "outside"].includes(deliveryArea)) {
      return res.status(400).json({
        message: "Invalid delivery area",
      });
    }

    // 2. Calculate each item using database prices
    const orderItems = [];
    let itemsTotal = 0;
    let preorderCount = 0;
    let preorderNote = "";

    for (const item of items) {
      const {
        productId,
        quantity,
        size,
        comboSizes,
        uclPatch = false,
        customName,
        customNumber,
      } = item;

      if (
        !productId ||
        !mongoose.isValidObjectId(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        typeof uclPatch !== "boolean"
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity",
        });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          message: "A product in your order was not found",
        });
      }

      // 3. Validate stock (pre-order products can be ordered at any stock)
      const isPreorder = product.availability === "preorder";

      if (isPreorder) {
        preorderCount += 1;
        if (!preorderNote && product.preorderNote) {
          preorderNote = product.preorderNote;
        }
      } else if (quantity > product.stock) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }

      // 4. Validate size (a combo has one size per jersey)
      let itemSize = size || null;
      let comboLines;
      let itemSizeExtra = 0;

      if (product.isCombo) {
        if (uclPatch || customName || customNumber) {
          return res.status(400).json({
            message: `Add-ons are not available for ${product.name}`,
          });
        }
        const sel = comboSelection(product, comboSizes);
        if (sel.error) return res.status(400).json({ message: sel.error });
        itemSize = sel.size;
        comboLines = sel.lines;
        itemSizeExtra = sel.extra;
      } else {
        if (
          size &&
          Array.isArray(product.sizes) &&
          !product.sizes.includes(size)
        ) {
          return res.status(400).json({
            message: `Invalid size for ${product.name}`,
          });
        }
        // 3XL / 4XL cost extra (set in utils/sizes.js)
        itemSizeExtra = extraForSize(size);
      }

      // 5. Validate optional add-ons
      const patch = product.addOns?.uclPatch;
      const printing = product.addOns?.customPrint;

      if (uclPatch && !patch?.enabled) {
        return res.status(400).json({
          message: `UCL patch is unavailable for ${product.name}`,
        });
      }

      const hasCustomName =
        typeof customName === "string" && customName.trim() !== "";
      const hasCustomNumber =
        customNumber !== null &&
        customNumber !== undefined &&
        String(customNumber).trim() !== "";

      if (hasCustomName !== hasCustomNumber) {
        return res.status(400).json({
          message: "Custom name and number must be provided together",
        });
      }

      const wantsPrinting = hasCustomName && hasCustomNumber;

      if (wantsPrinting && !printing?.enabled) {
        return res.status(400).json({
          message: `Custom printing is unavailable for ${product.name}`,
        });
      }

      // 6. Use the current selling price from the database
      const basePrice = product.discountedPrice;

      const patchPrice = uclPatch ? patch.price : 0;
      const printingPrice = wantsPrinting ? printing.price : 0;

      const sizeExtra = itemSizeExtra;

      const addOnsPrice = patchPrice + printingPrice;
      const finalUnitPrice = basePrice + sizeExtra + addOnsPrice;

      orderItems.push({
        productId: product._id.toString(),
        name: product.name,
        image: product.images?.[0] || null,
        size: itemSize,
        combo: comboLines,
        quantity,
        basePrice,
        sizeExtra,
        uclPatch,
        customName: wantsPrinting ? customName.trim() : null,
        customNumber: wantsPrinting ? String(customNumber).trim() : null,
        addOnsPrice,
        price: finalUnitPrice,
      });

      itemsTotal += finalUnitPrice * quantity;
    }

    // Pre-order and in-stock jerseys ship at different times: keep them apart
    if (preorderCount > 0 && preorderCount !== orderItems.length) {
      return res.status(400).json({
        message:
          "Pre-order jerseys must be ordered separately from in-stock jerseys",
      });
    }

    // 7. Calculate delivery and final total on the server
    const deliveryCharge = deliveryArea === "dhaka" ? 70 : 130;
    const totalPrice = itemsTotal + deliveryCharge;

    // 8. Save the order
    const orderNo = await nextOrderNo();
    const order = await Order.create({
      orderNo,
      customerName: customerName.trim(),
      phone: normalizedPhone,
      address: address.trim(),
      deliveryArea,
      items: orderItems,
      deliveryCharge,
      totalPrice,
      isPreorder: preorderCount > 0,
      preorderNote: preorderCount > 0 ? preorderNote : "",
      // Only an admin can tag a channel; public orders are always "web"
      source:
        req.adminCreated && ADMIN_SOURCES.includes(req.body.source)
          ? req.body.source
          : "web",
    });

    // 9. Clear relevant caches
    invalidateCache("orders:");
    invalidateCache(`track:${normalizedPhone}`);

    // 10. Send Purchase to Meta (server-side), website orders only.
    //     Admin-created orders would carry the admin's IP/browser and hurt
    //     matching quality. No await: it must never slow or break the order.
    if (!req.adminCreated) {
      try {
        sendPurchase(order, req);
      } catch (e) {
        console.error("Meta CAPI skipped:", e.message);
      }
    }

    // 11. Check the customer's delivery record (Steadfast), then tell the owner
    //     by phone notification (website orders only). Runs after the response,
    //     so the order never waits for it.
    attachRisk(order)
      .catch(() => null)
      .then((risk) => {
        if (!req.adminCreated) notifyNewOrder(order, risk);
      });

    return res.status(201).json(order);
  } catch (err) {
    console.error("Create Order Error:", err);

    return res.status(500).json({
      message: "Failed to create order",
    });
  }
};