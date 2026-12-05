import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { Order } from "@/services/api";
import { orderLabel } from "@/lib/orderLabel";
import { Line } from "./FormParts";

export default function SuccessView({
  placed,
  placedPreorder,
}: {
  placed: Order;
  placedPreorder: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-6 py-10">
      <div className="w-full space-y-5 rounded-3xl border border-border/60 bg-card p-8 text-center shadow-sm">
        <div className="flex justify-center">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold">
            {placedPreorder ? "Pre-order placed!" : "Order placed!"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Order #{orderLabel(placed)} ·{" "}
            {placed.items.reduce((s, i) => s + i.quantity, 0)} items
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          {placedPreorder
            ? "Thank you! We will call you shortly to confirm your pre-order."
            : "Thank you! We will call you shortly to confirm your order."}
        </p>

        <div className="space-y-1 rounded-xl bg-secondary/60 p-4 text-left">
          <Line label="Delivery" value={placed.deliveryCharge} />
          <Line
            label="Total to pay (Cash on Delivery)"
            value={placed.totalPrice}
            strong
          />
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <Link
            href="/track-order"
            className="flex h-12 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Track Your Order
          </Link>
          <Link
            href="/"
            className="flex h-12 items-center justify-center rounded-xl border border-border font-semibold hover:bg-secondary"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}