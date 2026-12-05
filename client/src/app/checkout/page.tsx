"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  createOrder,
  getSingleProduct,
  type Order,
} from "@/services/api";
import type { Product } from "@/types/product";
import { track, getMetaIds } from "@/lib/fbpixel";
import { useAbandonedCheckout } from "@/lib/useAbandonedCheckout";
import {
  BD_PHONE_REGEX,
  DEFAULT_ADDON_PRICE,
  DELIVERY,
  readStoredOrder,
  type CheckoutForm,
  type FormErrors,
  type StoredOrder,
} from "./lib";
import { EmptyView, LoadingView } from "./StateScreens";
import SuccessView from "./SuccessView";
import DeliveryForm from "./DeliveryForm";
import OrderSummary from "./OrderSummary";

export default function CheckoutPage() {
  const router = useRouter();

  const [loadState, setLoadState] = useState<
    "loading" | "ready" | "empty" | "error"
  >("loading");
  const [stored, setStored] = useState<StoredOrder | null>(null);
  const [product, setProduct] = useState<Product | null>(null);

  const [form, setForm] = useState<CheckoutForm>({
    customerName: "",
    phone: "",
    address: "",
    deliveryArea: "dhaka",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);

  // Save typed details (once a valid phone is entered) for follow-up
  useAbandonedCheckout({
    enabled: loadState === "ready" && !placed,
    form,
    productId: product?._id,
    productName: product?.name,
    size: stored?.size,
    quantity: stored?.quantity,
  });

  // Load the saved selection + the product
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const order = readStoredOrder();

      if (!order) {
        if (!cancelled) setLoadState("empty");
        return;
      }

      try {
        const p = await getSingleProduct(order.productId);

        if (cancelled) return;
        setStored(order);
        setProduct(p);
        setLoadState("ready");

        track("InitiateCheckout", {
          content_ids: [p._id],
          content_name: p.name,
          content_type: "product",
          value: p.discountedPrice * order.quantity,
          currency: "BDT",
          num_items: order.quantity,
        });
      } catch (err) {
        console.error("5. Product Loading Error:", err);
        if (!cancelled) setLoadState("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Loading / empty / error ──────────────────────────────────────────────
  if (loadState === "loading") return <LoadingView />;

  if (loadState === "empty" || loadState === "error" || !stored || !product) {
    return <EmptyView isError={loadState === "error"} />;
  }

  // ── Success ──────────────────────────────────────────────────────────────
  if (placed) return <SuccessView placed={placed} />;

  // ── Price breakdown (display only) ───────────────────────────────────────
  const uclActive =
    stored.uclPatch && product.addOns?.uclPatch?.enabled === true;
  const printActive =
    Boolean(stored.customName || stored.customNumber) &&
    product.addOns?.customPrint?.enabled === true;

  const uclPrice = product.addOns?.uclPatch?.price ?? DEFAULT_ADDON_PRICE;
  const printPrice = product.addOns?.customPrint?.price ?? DEFAULT_ADDON_PRICE;

  const qty = stored.quantity;
  const jerseyTotal = product.discountedPrice * qty;
  const uclTotal = uclActive ? uclPrice * qty : 0;
  const printTotal = printActive ? printPrice * qty : 0;
  const subtotal = jerseyTotal + uclTotal + printTotal;
  const deliveryCharge = DELIVERY[form.deliveryArea].charge;
  const total = subtotal + deliveryCharge;

  const printText = [stored.customName, stored.customNumber]
    .filter(Boolean)
    .join(" ");
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  // ── Submit ───────────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.customerName.trim()) e.customerName = "Please enter your name";
    if (!BD_PHONE_REGEX.test(form.phone)) {
      e.phone = "Enter a valid 11-digit mobile number (01XXXXXXXXX)";
    }
    if (!form.address.trim()) e.address = "Please enter your full address";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !validate()) return;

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
            productId: product._id,
            quantity: qty,
            size: stored.size,
            uclPatch: uclActive,
            customName: printActive ? stored.customName : null,
            customNumber: printActive ? stored.customNumber : null,
          },
        ],
        meta: getMetaIds(),
      });

      try {
        localStorage.removeItem("order");
      } catch {
        /* ignore */
      }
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

      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error("7. Create Order Error:", err);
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
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-2xl font-bold md:text-3xl">
          Checkout
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-8 lg:grid-cols-5"
      >
        <DeliveryForm form={form} setForm={setForm} errors={errors} />
        <OrderSummary
          product={product}
          stored={stored}
          pricing={{
            uclActive,
            printActive,
            qty,
            jerseyTotal,
            uclTotal,
            printTotal,
            subtotal,
            deliveryCharge,
            total,
            printText,
            outOfStock,
          }}
          submitError={submitError}
          submitting={submitting}
        />
      </form>
    </div>
  );
}