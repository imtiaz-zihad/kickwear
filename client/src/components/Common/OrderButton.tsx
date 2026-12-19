"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import QuantitySelector from "./QuantitySelector";
import { SIZE_CHART } from "./SizeChart";
import type { ProductAddOns } from "@/types/product";
import { createOrder, type DeliveryArea, type Order } from "@/services/api";
import { track, getMetaIds } from "@/lib/fbpixel";
import { useAbandonedCheckout } from "@/lib/useAbandonedCheckout";
import { useCart } from "@/lib/cart";
import {
  JACKET_SIZE_CHART,
  KIDS_SIZE_CHART,
  comboExtra,
  sizeExtra,
  sizeGuideFor,
} from "@/lib/sizes";
import {
  BD_PHONE_REGEX,
  CONTACT_NUMBER,
  DEFAULT_ADDON_PRICE,
  DELIVERY,
  money,
  type DeliveryForm,
  type Errors,
} from "./order/constants";
import { WhatsAppIcon } from "./order/WhatsAppIcon";
import OrderSuccess from "./order/OrderSuccess";
import SizePicker from "./order/SizePicker";
import ComboSizePicker, { type ComboSlot } from "./order/ComboSizePicker";
import CustomizeSection from "./order/CustomizeSection";
import DeliveryCard from "./order/DeliveryCard";
import PriceSummary from "./order/PriceSummary";

interface Props {
  productId: string;
  productName: string; // used in the WhatsApp message
  basePrice: number; // discounted jersey price
  image?: string | null; // first product image (shown in the cart)
  sizes?: string[]; // empty → no size selection needed
  category?: string; // picks the size chart (jacket / kids / jersey)
  combo?: ComboSlot[]; // combo only: the jerseys inside it (one size each)
  addOns?: ProductAddOns;
  outOfStock?: boolean;
  preorder?: boolean; // not in stock yet, but can be ordered
  preorderNote?: string; // "Delivery 20-25 Nov"
}

export default function OrderButton({
  productId,
  productName,
  basePrice,
  image,
  sizes = [],
  category,
  combo = [],
  addOns,
  outOfStock = false,
  preorder = false,
  preorderNote = "",
}: Props) {
  const uid = useId();
  const { addItem, count: cartCount } = useCart();

  // wraps both the form and the success card (used to scroll after ordering)
  const rootRef = useRef<HTMLDivElement>(null);
  // makes AddToCart / InitiateCheckout fire only once per visit
  const startedRef = useRef(false);
  // AddToCart already sent by the "Add to Cart" button
  const cartTrackedRef = useRef(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState<string | null>(null);
  // combo: the size picked for each jersey (null = not picked yet)
  const [comboSizes, setComboSizes] = useState<(string | null)[]>(() =>
    combo.map(() => null),
  );
  const [uclPatch, setUclPatch] = useState(false);
  const [printOn, setPrintOn] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customNumber, setCustomNumber] = useState("");

  const [form, setForm] = useState<DeliveryForm>({
    customerName: "",
    phone: "",
    address: "",
    deliveryArea: "dhaka" as DeliveryArea,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);
  const [cartMsg, setCartMsg] = useState<"" | "added" | "full" | "mixed">("");

  const isCombo = combo.length > 0;
  const needsSize = sizes.length > 0 && !isCombo;
  // add-ons are not available on combos
  const uclAvailable = !isCombo && addOns?.uclPatch?.enabled === true;
  const printAvailable = !isCombo && addOns?.customPrint?.enabled === true;
  const uclPrice = addOns?.uclPatch?.price ?? DEFAULT_ADDON_PRICE;
  const printPrice = addOns?.customPrint?.price ?? DEFAULT_ADDON_PRICE;

  const uclActive = uclAvailable && uclPatch;
  const printActive = printAvailable && printOn;

  const comboDone = isCombo && comboSizes.every(Boolean);
  // what shows as "size" for this order line (a combo lists every size)
  const sizeLabel = isCombo
    ? comboDone
      ? comboSizes.join(", ")
      : null
    : size;
  const sizeExtraPrice = isCombo ? comboExtra(comboSizes) : sizeExtra(size);
  const unitPrice =
    basePrice +
    sizeExtraPrice +
    (uclActive ? uclPrice : 0) +
    (printActive ? printPrice : 0);
  const subtotal = unitPrice * quantity;
  const deliveryCharge = DELIVERY[form.deliveryArea].charge;
  const total = subtotal + deliveryCharge;

  const guide = sizeGuideFor(category, sizes);
  const kidsRow =
    guide === "kids" ? KIDS_SIZE_CHART.find((r) => r.size === size) : undefined;
  const chartRow =
    guide === "jacket"
      ? JACKET_SIZE_CHART.find((r) => r.size === size)
      : guide === "jersey"
        ? SIZE_CHART.find((r) => r.size === size)
        : undefined;

  // Save typed details (once a valid phone is entered) for follow-up
  useAbandonedCheckout({
    enabled: !placed && !outOfStock,
    form,
    productId,
    productName,
    size: sizeLabel,
    quantity,
  });

  // WhatsApp message reflects the current selection
  const printText = [customName.trim(), customNumber.trim()]
    .filter(Boolean)
    .join(" ");
  const waMessage = [
    `Hi! I want to ${preorder ? "pre-order" : "order"}: ${productName}`,
    isCombo
      ? combo.map((c, i) => `${c.name}: ${comboSizes[i] ?? "?"}`).join("\n")
      : size && `Size: ${size}${kidsRow ? ` (age ${kidsRow.age})` : ""}`,
    `Quantity: ${quantity}`,
    uclActive && "UCL patch: Yes",
    printActive && printText && `Name & number: ${printText}`,
    `Total: ${money(subtotal)} (+ delivery)`,
  ]
    .filter(Boolean)
    .join("\n");
  const whatsappHref = `https://wa.me/${CONTACT_NUMBER}?text=${encodeURIComponent(waMessage)}`;
  const callHref = `tel:+${CONTACT_NUMBER}`;

  const pixelData = () => ({
    content_ids: [productId],
    content_name: productName,
    content_type: "product",
    value: subtotal,
    currency: "BDT",
    num_items: quantity,
  });

  // Fires once, when the customer starts filling in the delivery details
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (!cartTrackedRef.current) track("AddToCart", pixelData());
    track("InitiateCheckout", pixelData());
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.focus({ preventScroll: true });
    }
  };

  // includeDelivery=false → only check the product selection (for Add to Cart)
  const validate = (includeDelivery: boolean): boolean => {
    const e: Errors = {};
    let firstId = "";
    const fail = (key: keyof Errors, msg: string, id: string) => {
      e[key] = msg;
      if (!firstId) firstId = id;
    };

    if (needsSize && !size) fail("size", "Please select a size", `${uid}-size`);
    if (isCombo && !comboDone) {
      fail("size", "Please choose a size for every jersey", `${uid}-size`);
    }
    if (printActive && !customName.trim() && !customNumber.trim()) {
      fail("print", "Enter a name or number to print", `${uid}-print`);
    }

    if (includeDelivery) {
      if (!form.customerName.trim()) {
        fail("customerName", "Please enter your name", `${uid}-cname`);
      }
      if (!BD_PHONE_REGEX.test(form.phone)) {
        fail("phone", "Enter a valid 11-digit mobile number (01XXXXXXXXX)", `${uid}-phone`);
      }
      if (!form.address.trim()) {
        fail("address", "Please enter your full address", `${uid}-address`);
      }
    }

    setErrors(e);
    if (firstId) scrollToId(firstId);
    return Object.keys(e).length === 0;
  };

  const handleAddToCart = () => {
    if (outOfStock || !validate(false)) return;

    const result = addItem({
      productId,
      name: productName,
      image: image ?? null,
      size: sizeLabel,
      comboSizes: isCombo ? (comboSizes as string[]) : null,
      comboNames: isCombo ? combo.map((c) => c.name) : null,
      quantity,
      uclPatch: uclActive,
      customName: printActive ? customName.trim() || null : null,
      customNumber: printActive ? customNumber.trim() || null : null,
      basePrice,
      uclPrice,
      printPrice,
      preorder,
      preorderNote,
    });

    if (addedTimer.current) clearTimeout(addedTimer.current);

    if (result === "full" || result === "mixed") {
      setCartMsg(result);
      return;
    }

    track("AddToCart", pixelData());
    cartTrackedRef.current = true;
    setCartMsg("added");
    addedTimer.current = setTimeout(() => setCartMsg(""), 8000);
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submitting || outOfStock || !validate(true)) return;

    const name = printActive ? customName.trim() : "";
    const number = printActive ? customNumber.trim() : "";

    setSubmitting(true);
    setSubmitError("");

    try {
      // Only selections are sent. The server calculates every price.
      const order = await createOrder({
        customerName: form.customerName.trim(),
        phone: form.phone,
        address: form.address.trim(),
        deliveryArea: form.deliveryArea,
        items: [
          {
            productId,
            quantity,
            size: isCombo ? null : size,
            comboSizes: isCombo ? (comboSizes as string[]) : undefined,
            uclPatch: uclActive,
            customName: name || null,
            customNumber: number || null,
          },
        ],
        meta: getMetaIds(),
      });

      setPlaced(order);

      track(
        "Purchase",
        {
          value: order.totalPrice,
          currency: "BDT",
          content_ids: order.items.map((i) => i.productId),
          content_type: "product",
          num_items: order.items.reduce((sum, i) => sum + i.quantity, 0),
        },
        order._id, // same id the server sends → Meta de-duplicates
      );

      requestAnimationFrame(() =>
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
    } catch (err) {
      console.error("Create order error:", err);
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : "Could not place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef} className="scroll-mt-24">
      {placed ? (
        /* ── Success ── */
        <OrderSuccess placed={placed} preorder={preorder} preorderNote={preorderNote} />
      ) : (
        /* ── Order form ── */
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Pre-order notice */}
          {preorder && (
            <div className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-sm">
                <p className="font-semibold text-amber-700">
                  Pre-order{preorderNote ? ` · ${preorderNote}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  This jersey is not in stock yet. Order now and we will call you to
                  confirm. Delivery after it arrives. Cash on Delivery.
                </p>
              </div>
            </div>
          )}

          {/* Combo: one size per jersey */}
          {isCombo && (
            <ComboSizePicker
              id={`${uid}-size`}
              slots={combo}
              sizes={sizes}
              picked={comboSizes}
              onPick={(i, s) => {
                setComboSizes((prev) => prev.map((p, idx) => (idx === i ? s : p)));
                setErrors((e) => ({ ...e, size: undefined }));
              }}
              error={errors.size}
            />
          )}

          {/* Size */}
          {needsSize && (
            <SizePicker
              id={`${uid}-size`}
              sizes={sizes}
              size={size}
              onSelect={(s) => {
                setSize(s);
                setErrors((e) => ({ ...e, size: undefined }));
              }}
              error={errors.size}
              guide={guide}
              kidsRow={kidsRow}
              chartRow={chartRow}
            />
          )}

          {/* Add-ons: UCL patch + Name & Number side by side */}
          {(uclAvailable || printAvailable) && (
            <CustomizeSection
              id={`${uid}-print`}
              uclAvailable={uclAvailable}
              printAvailable={printAvailable}
              uclPrice={uclPrice}
              printPrice={printPrice}
              uclPatch={uclPatch}
              printOn={printOn}
              printActive={printActive}
              onToggleUcl={() => setUclPatch((v) => !v)}
              onTogglePrint={() => {
                setPrintOn((v) => !v);
                setErrors((e) => ({ ...e, print: undefined }));
              }}
              customName={customName}
              customNumber={customNumber}
              setCustomName={setCustomName}
              setCustomNumber={setCustomNumber}
              quantity={quantity}
              error={errors.print}
            />
          )}

          {/* Quantity + WhatsApp (wide) + Call + Add to Cart (right) */}
          <div>
            <span className="mb-2 block text-sm font-semibold">Quantity</span>

            <div className="flex flex-wrap items-center gap-2">
              <QuantitySelector quantity={quantity} setQuantity={setQuantity} />

              <div className="flex min-w-0 flex-1 basis-24 items-center gap-2">
                <a
                  href={whatsappHref}
                  onClick={() => track("Contact", { content_name: productName })}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Order on WhatsApp"
                  title="WhatsApp"
                  className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-green-600/40 px-3 text-sm font-semibold text-green-600 transition-colors hover:bg-green-50"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span className="hidden truncate sm:inline">WhatsApp</span>
                </a>

                <a
                  href={callHref}
                  onClick={() => track("Contact", { content_name: productName })}
                  aria-label="Call us"
                  title="Call"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
                >
                  <Phone className="h-5 w-5" />
                </a>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="ml-auto flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border-2 border-primary px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShoppingCart size={16} />
                Add to Cart
              </button>
            </div>

            {cartMsg === "added" && (
              <div
                role="status"
                className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/20"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Added to cart ({cartCount} {cartCount === 1 ? "item" : "items"})
                </span>
                <Link href="/cart" className="shrink-0 font-semibold underline">
                  View cart
                </Link>
              </div>
            )}

            {cartMsg === "mixed" && (
              <div
                role="alert"
                className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-700"
              >
                <span>
                  Pre-order and in-stock jerseys must be ordered separately. Please
                  check out your cart first.
                </span>
                <Link href="/cart" className="shrink-0 font-semibold underline">
                  View cart
                </Link>
              </div>
            )}

            {cartMsg === "full" && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600"
              >
                Your cart is full. Please place this order first, then add more.
              </p>
            )}
          </div>

          {/* Delivery info (single-page checkout) */}
          <DeliveryCard
            uid={uid}
            form={form}
            setForm={setForm}
            errors={errors}
            setErrors={setErrors}
            onFocusStart={handleFormStart}
          />

          {/* Price summary */}
          <PriceSummary
            quantity={quantity}
            basePrice={basePrice}
            itemLabel={isCombo ? "Combo" : "Jersey"}
            size={isCombo ? null : size}
            sizeExtraPrice={sizeExtraPrice}
            uclActive={uclActive}
            uclPrice={uclPrice}
            printActive={printActive}
            printPrice={printPrice}
            deliveryCharge={deliveryCharge}
            total={total}
          />

          {/* Place order */}
          <div className="space-y-3">
            {submitError && (
              <p
                role="alert"
                className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || outOfStock}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {outOfStock ? (
                "Out of Stock"
              ) : submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Placing order…
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />{" "}
                  {preorder ? "Place Pre-order" : "Place Order"} · {money(total)}
                </>
              )}
            </button>

            <p className="text-center text-xs text-muted-foreground">
              Ordering more than one jersey? Tap Add to Cart for each, then check
              out together.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}