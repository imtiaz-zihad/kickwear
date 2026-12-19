// Combo products: one product that holds several jerseys at one fixed price
// (e.g. 3 Real Madrid jerseys). The customer picks a size for each jersey.
const { sizeExtra } = require("./sizes");

// Check the sizes picked for a combo and work out the extra price.
// Returns { size, lines, extra } or { error }.
//   size  → "M, L, XL" (shown wherever an order shows a size)
//   lines → [{ name, size }] one per jersey in the combo
//   extra → 3XL / 4XL surcharge added up over all jerseys
function comboSelection(product, comboSizes) {
  const slots = product.comboItems || [];

  if (!Array.isArray(comboSizes) || comboSizes.length !== slots.length) {
    return { error: `Choose a size for every jersey in ${product.name}` };
  }

  for (const s of comboSizes) {
    if (
      typeof s !== "string" ||
      (Array.isArray(product.sizes) &&
        product.sizes.length > 0 &&
        !product.sizes.includes(s))
    ) {
      return { error: `Invalid size for ${product.name}` };
    }
  }

  return {
    size: comboSizes.join(", "),
    lines: slots.map((slot, i) => ({ name: slot.name, size: comboSizes[i] })),
    extra: comboSizes.reduce((sum, s) => sum + sizeExtra(s), 0),
  };
}

// Turn the admin's chosen product ids into the combo's jersey list.
// The same jersey may be picked more than once. Returns { items } or { error }.
async function buildComboItems(Product, ids) {
  const mongoose = require("mongoose");

  if (
    !Array.isArray(ids) ||
    ids.length < 2 ||
    ids.length > 6 ||
    !ids.every((id) => mongoose.isValidObjectId(id))
  ) {
    return { error: "A combo needs 2 to 6 jerseys" };
  }

  const found = await Product.find({ _id: { $in: ids }, isCombo: { $ne: true } })
    .select("name slug images")
    .lean();
  const byId = new Map(found.map((p) => [String(p._id), p]));

  const items = [];
  for (const id of ids) {
    const p = byId.get(String(id));
    if (!p) return { error: "A jersey in this combo was not found" };
    items.push({
      productId: String(p._id),
      name: p.name,
      slug: p.slug || "",
      image: p.images?.[0] || "",
    });
  }
  return { items };
}

module.exports = { comboSelection, buildComboItems };