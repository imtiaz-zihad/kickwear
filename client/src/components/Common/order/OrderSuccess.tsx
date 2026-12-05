import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { Order } from "@/services/api";
import { orderLabel } from "@/lib/orderLabel";
import { Row } from "./FormParts";

export default function OrderSuccess({
  placed,
  preorder,
  preorderNote,
}: {
  placed: Order;
  preorder: boolean;
  preorderNote: string;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-green-600/30 bg-green-50 p-6 text-center dark:bg-green-950/20">
      <div className="flex justify-center">
        <div className="rounded-full bg-green-100 p-3">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold">
          {preorder ? "Pre-order placed!" : "Order placed!"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Order #{orderLabel(placed)}
        </p>
      </div>

      <p className="text-sm text-muted-foreground">
        {preorder
          ? `Thank you! We will call you shortly to confirm your pre-order.${
              preorderNote ? ` Expected: ${preorderNote}.` : ""
            }`
          : "Thank you! We will call you shortly to confirm your order."}
      </p>

      <div className="space-y-1 rounded-xl bg-background/70 p-4 text-left text-sm">
        <Row label="Delivery" value={placed.deliveryCharge} />
        <Row
          label="Total to pay (Cash on Delivery)"
          value={placed.totalPrice}
          strong
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <Link
          href="/track-order"
          className="flex h-12 flex-1 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Track Your Order
        </Link>
        <Link
          href="/"
          className="flex h-12 flex-1 items-center justify-center rounded-xl border border-border bg-background font-semibold hover:bg-secondary"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}