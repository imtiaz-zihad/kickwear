import Link from "next/link";
import { Package } from "lucide-react";
import OrderCard from "./OrderCard";
import type { Order } from "./lib";

export function OrderSkeleton() {
  return (
    <div className="animate-pulse space-y-5 rounded-2xl border border-border/60 bg-card p-5">
      <div className="h-5 w-40 rounded bg-secondary" />
      <div className="h-9 w-full rounded bg-secondary" />
      <div className="h-16 w-full rounded bg-secondary" />
    </div>
  );
}

export function Results({
  orders,
  searchedPhone,
}: {
  orders: Order[];
  searchedPhone: string;
}) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
        <p className="font-semibold">No orders found for {searchedPhone}</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
          Check the number and try again, or place a new order.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        {orders.length} {orders.length === 1 ? "order" : "orders"} found for{" "}
        <span className="font-semibold text-foreground">{searchedPhone}</span>
      </p>
      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
    </div>
  );
}