import { Loader2 } from "lucide-react";
import { hasPrint, lineSizeExtra, type CartLine } from "@/lib/cart";
import { Line } from "./FormParts";
import { money } from "./lib";

export default function OrderSummary({
  lines,
  totalQty,
  subtotal,
  deliveryCharge,
  total,
  isPreorder,
  submitError,
  submitting,
}: {
  lines: CartLine[];
  totalQty: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  isPreorder: boolean;
  submitError: string;
  submitting: boolean;
}) {
  return (
    <div className="space-y-4 self-start rounded-2xl border border-border/60 bg-card p-5 md:p-6 lg:col-span-2 lg:sticky lg:top-28">
      <h2 className="text-lg font-semibold">Order Summary</h2>

      {/* Each item with its own breakdown */}
      <ul className="space-y-3">
        {lines.map((l) => {
          const printText = [l.customName, l.customNumber]
            .filter(Boolean)
            .join(" ");
          return (
            <li key={l.key} className="rounded-xl bg-secondary/50 p-3 text-sm">
              <p className="font-semibold leading-snug">
                {l.name}
                {l.size && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · Size {l.size}
                  </span>
                )}
              </p>
              <div className="mt-2 space-y-1">
                <Line label={`Jersey × ${l.quantity}`} value={l.basePrice * l.quantity} />
                {lineSizeExtra(l) > 0 && (
                  <Line
                    label={
                      l.comboSizes?.length
                        ? `Size extra × ${l.quantity}`
                        : `Size ${l.size} extra × ${l.quantity}`
                    }
                    value={lineSizeExtra(l) * l.quantity}
                  />
                )}
                {l.uclPatch && (
                  <Line
                    label={`UCL patch × ${l.quantity}`}
                    value={l.uclPrice * l.quantity}
                  />
                )}
                {hasPrint(l) && (
                  <Line
                    label={`Print "${printText}" × ${l.quantity}`}
                    value={l.printPrice * l.quantity}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="space-y-2 border-t border-border/60 pt-4">
        <Line
          label={`Subtotal (${totalQty} ${totalQty === 1 ? "item" : "items"})`}
          value={subtotal}
        />
        <Line label="Delivery" value={deliveryCharge} />
      </div>

      <div className="border-t border-border/60 pt-4">
        <Line label="Total (Cash on Delivery)" value={total} strong />
      </div>

      {submitError && (
        <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Placing order…
          </>
        ) : (
          <>
            {isPreorder ? "Place Pre-order" : "Place Order"} · {money(total)}
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Delivery charge is added once for the whole order. Final price is
        confirmed by our system when you place the order.
      </p>
    </div>
  );
}