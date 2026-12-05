import Image from "next/image";
import Link from "next/link";
import { Loader2, ShoppingBag } from "lucide-react";
import { productPath } from "@/lib/productUrl";
import type { Product } from "@/types/product";
import { Line } from "./FormParts";
import { money, type StoredOrder } from "./lib";

export interface Pricing {
  uclActive: boolean;
  printActive: boolean;
  qty: number;
  jerseyTotal: number;
  uclTotal: number;
  printTotal: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  printText: string;
  outOfStock: boolean;
}

export default function OrderSummary({
  product,
  stored,
  pricing,
  submitError,
  submitting,
}: {
  product: Product;
  stored: StoredOrder;
  pricing: Pricing;
  submitError: string;
  submitting: boolean;
}) {
  const {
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
  } = pricing;
  const image = product.images?.[0];

  return (
    <div className="space-y-4 self-start rounded-2xl border border-border/60 bg-card p-5 md:p-6 lg:col-span-2 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold">Order Summary</h2>

      <div className="flex gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ShoppingBag className="h-6 w-6 opacity-40" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug">{product.name}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
            {stored.size && (
              <span className="rounded-full bg-secondary px-2 py-0.5 font-medium">
                Size {stored.size}
              </span>
            )}
            <span className="rounded-full bg-secondary px-2 py-0.5 font-medium">
              Qty {qty}
            </span>
            {uclActive && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                UCL patch
              </span>
            )}
            {printActive && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                Print: {printText}
              </span>
            )}
          </div>
          <Link
            href={productPath(product)}
            className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
          >
            Change
          </Link>
        </div>
      </div>

      <div className="space-y-2 border-t border-border/60 pt-4">
        <Line label={`Jersey × ${qty}`} value={jerseyTotal} />
        {uclActive && <Line label={`UCL patch × ${qty}`} value={uclTotal} />}
        {printActive && (
          <Line label={`Name & number × ${qty}`} value={printTotal} />
        )}
        <Line label="Subtotal" value={subtotal} />
        <Line label="Delivery" value={deliveryCharge} />
      </div>

      <div className="border-t border-border/60 pt-4">
        <Line label="Total" value={total} strong />
      </div>

      {outOfStock && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
        >
          This product is currently out of stock.
        </p>
      )}

      {submitError && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
        >
          {submitError}
        </p>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Apnar phone number diye amra order niye jogajog korte pari.
      </p>

      <button
        type="submit"
        disabled={submitting || outOfStock}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Placing order…
          </>
        ) : (
          <>Place Order · {money(total)}</>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Final price is confirmed by our system when you place the order.
      </p>
    </div>
  );
}