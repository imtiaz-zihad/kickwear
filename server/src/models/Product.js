const mongoose = require("mongoose");

const { ALL_SIZES, DEFAULT_SIZES } = require("../utils/sizes");
const SLEEVES = ["half", "full"];
const AVAILABILITY = ["in-stock", "preorder"];

const productSchema = new mongoose.Schema(
  {
    // "Barcelona Home 26/27"
    name: { type: String, required: true, trim: true },

    // clean URL part: "barcelona-home-26-27-half-sleeve" (created once)
    slug: { type: String, unique: true, sparse: true, lowercase: true, trim: true },

    // slug: "club-jersey" | "country-jersey" | "retro" | "jacket"
    category: { type: String, required: true, lowercase: true, trim: true },

    // team / country slug: "barcelona", "real-madrid", "argentina"
    subcategory: { type: String, lowercase: true, trim: true },

    // "half" | "full" (optional, e.g. not needed for jackets)
    sleeve: { type: String, enum: SLEEVES },

    // "26/27"
    season: { type: String, trim: true },

    // sizes this product is sold in: S-4XL for adults (3XL / 4XL cost extra),
    // 16-28 for kids sets (see utils/sizes.js)
    sizes: { type: [{ type: String, enum: ALL_SIZES }], default: DEFAULT_SIZES },

    // optional paid extras (price is per jersey)
    addOns: {
      uclPatch: {
        enabled: { type: Boolean, default: false },
        price: { type: Number, default: 200, min: 0 },
      },
      customPrint: {
        enabled: { type: Boolean, default: false }, // name + number printing
        price: { type: Number, default: 200, min: 0 },
      },
    },

    images: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: "At least one image is required",
      },
    },

    originalPrice: { type: Number, required: true, min: 1 }, // regular price
    discountedPrice: { type: Number, required: true, min: 1 }, // selling price
    discountPercentage: { type: Number, default: 0 },

    isFeatured: { type: Boolean, default: false },
    description: String,
    stock: { type: Number, default: 1 },

    // "in-stock" = normal product, "preorder" = can be ordered even at stock 0
    availability: { type: String, enum: AVAILABILITY, default: "in-stock" },
    // shown to customers on pre-order products, e.g. "Delivery 20-25 Nov"
    preorderNote: { type: String, trim: true, maxlength: 100, default: "" },

    // Combo: several jerseys sold together at one fixed price (discountedPrice).
    // The customer picks a size for every jersey in comboItems.
    isCombo: { type: Boolean, default: false },
    comboItems: {
      type: [
        new mongoose.Schema(
          {
            productId: { type: String, required: true },
            name: { type: String, required: true },
            slug: { type: String, default: "" },
            image: { type: String, default: "" },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },

    // manual display order set from the admin ("Arrange order"):
    // higher number = shown earlier. Products without it come after the
    // arranged ones, newest first.
    priority: { type: Number },
  },
  { timestamps: true } // createdAt / updatedAt → "newest first" sorting
);

// ✅ Indexes for fast filtering
productSchema.index({ category: 1, subcategory: 1 }); // category page + team filter
productSchema.index({ isFeatured: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ priority: -1, createdAt: -1 }); // default list order
productSchema.index({ availability: 1 });

module.exports = mongoose.model("Product", productSchema);
module.exports.SIZES = ALL_SIZES;
module.exports.SLEEVES = SLEEVES;
module.exports.AVAILABILITY = AVAILABILITY;