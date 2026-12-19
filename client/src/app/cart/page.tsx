"use client";

import { useId, useRef, useState } from "react";
import { createOrder, type Order } from "@/services/api";
import { track, getMetaIds } from "@/lib/fbpixel";
import { useAbandonedCheckout } from "@/lib/useAbandonedCheckout";
import { lineTotal, useCart } from "@/lib/cart";
import { BD_PHONE_REGEX, DELIVERY, type CartForm, type FormErrors } from "./lib";
import { EmptyCart, LoadingView } from "./CartStates";
import SuccessView from "./SuccessView";
import PreorderBanner from "./PreorderBanner";
import CartItems from "./CartItems";
import DeliveryInfo from "./DeliveryInfo";
import OrderSummary from "./OrderSummary";

export default function CartPage() {
  const uid = useId();
  const startedRef = useRef(false);
  const { lines, ready, updateQty, remove, clear } = useCart();

  const [form, setForm] = useState<CartForm>({
    customerName: "",
    phone: "",
    address: "",
    deliveryArea: "dhaka",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);
  const [placedPreorder, setPlacedPreorder] = useState(false);

  const subtotal = lines.reduce((s, l) => s + lineTotal(l), 0);
  const totalQty = lines.reduce((s, l) => s + l.quantity, 0);
  const deliveryCharge = DELIVERY[form.deliveryArea].charge;
  const total = subtotal + deliveryCharge;

  // The cart never mixes pre-order and in-stock jerseys
  const isPreorder = lines.length > 0 && lines[0].preorder;
  const preorderNote = lines.find((l) => l.preorderNote)?.preorderNote ?? "";

  // One-line summary of the whole cart for the "abandoned checkout" list
  const summary = lines
    .map((l) => `${l.name}${l.size ? ` (${l.size})` : ""} x${l.quantity}`)
    .join(", ")
    .slice(0, 190);

  useAbandonedCheckout({
    enabled: ready && lines.length > 0 && !placed,
    form,
    productId: lines[0]?.productId,
    productName: isPreorder ? `[Pre-order] ${summary}`.slice(0, 190) : summary,
    size: null,
    quantity: totalQty,
  });

  const pixelData = () => ({
    content_ids: lines.map((l) => l.productId),
    content_type: "product",
    value: subtotal,
    currency: "BDT",
    num_items: totalQty,
  });

  // InitiateCheckout once, when the customer starts typing their details
  const handleFormStart = () => {
    if (startedRef.current || lines.length === 0) return;
    startedRef.current = true;
    track("InitiateCheckout", pixelData());
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    let firstId = "";
    if (!form.customerName.trim()) {
      e.customerName = "Please enter your name";
      firstId ||= `${uid}-name`;
    }
    if (!BD_PHONE_REGEX.test(form.phone)) {
      e.phone = "Enter a valid 11-digit mobile number (01XXXXXXXXX)";
      firstId ||= `${uid}-phone`;
    }
    if (!form.address.trim()) {
      e.address = "Please enter your full address";
      firstId ||= `${uid}-address`;
    }
    setErrors(e);
    if (firstId) {
      const el = document.getElementById(firstId);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLInputElement | null)?.focus({ preventScroll: true });
    }
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submitting || lines.length === 0 || !validate()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      // Only selections are sent. The server calculates every price.
      const order = await createOrder({
        customerName: form.customerName.trim(),
        phone: form.phone,
        address: form.address.trim(),
        deliveryArea: form.deliveryArea,
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          size: l.comboSizes?.length ? null : l.size,
          comboSizes: l.comboSizes?.length ? l.comboSizes : undefined,
          uclPatch: l.uclPatch,
          customName: l.customName,
          customNumber: l.customNumber,
        })),
        meta: getMetaIds(),
      });

      setPlacedPreorder(isPreorder);
      setPlaced(order);
      clear();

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

      window.scrollTo({ top: 0 });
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

  if (!ready) return <LoadingView />;
  if (placed) return <SuccessView placed={placed} placedPreorder={placedPreorder} />;
  if (lines.length === 0) return <EmptyCart />;

  // ── Cart + checkout ──────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-6 font-display text-2xl font-bold md:text-3xl">
        Your Cart{" "}
        <span className="text-base font-medium text-muted-foreground">
          ({totalQty} {totalQty === 1 ? "item" : "items"})
        </span>
      </h1>

      {isPreorder && <PreorderBanner note={preorderNote} />}

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-5">
        {/* LEFT: items + delivery info */}
        <div className="space-y-5 lg:col-span-3">
          <CartItems lines={lines} updateQty={updateQty} remove={remove} />
          <DeliveryInfo
            uid={uid}
            form={form}
            setForm={setForm}
            errors={errors}
            setErrors={setErrors}
            onFocusCapture={handleFormStart}
          />
        </div>

        <OrderSummary
          lines={lines}
          totalQty={totalQty}
          subtotal={subtotal}
          deliveryCharge={deliveryCharge}
          total={total}
          isPreorder={isPreorder}
          submitError={submitError}
          submitting={submitting}
        />
      </form>
    </div>
  );
}