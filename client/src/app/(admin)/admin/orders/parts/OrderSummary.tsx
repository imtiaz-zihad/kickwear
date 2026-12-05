import { ADVANCE_METHODS, money } from "../lib";
import type { Order } from "../lib";
import { inputCls } from "./editShared";

export default function OrderSummary({
  selected,
  editing,
  previewSubtotal,
  previewDelivery,
  delivery,
  onDeliveryChange,
  advance,
  due,
}: {
  selected: Order;
  editing: boolean;
  previewSubtotal: number;
  previewDelivery: number;
  delivery: string;
  onDeliveryChange: (v: string) => void;
  advance: number;
  due: number;
}) {
  return (
    <div className="mt-4 space-y-1 border-t border-border/60 pt-4 text-sm">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{money(previewSubtotal)}</span>
      </div>
      <div className="flex items-center justify-between">
        <span>Delivery</span>
        {editing ? (
          <input
            type="number"
            min={0}
            value={delivery}
            onChange={(e) => onDeliveryChange(e.target.value)}
            className={`${inputCls} w-24 text-right`}
          />
        ) : (
          <span>{money(selected.deliveryCharge)}</span>
        )}
      </div>
      <div className="flex justify-between text-base font-semibold">
        <span>Total (Cash on Delivery)</span>
        <span className="text-primary">
          {money(previewSubtotal + previewDelivery)}
        </span>
      </div>
      {selected.edited && selected.originalTotal != null && !editing && (
        <p className="text-xs text-muted-foreground">
          Original total: {money(selected.originalTotal)}
        </p>
      )}

      {/* Advance paid / due on delivery */}
      {!editing && advance > 0 && (
        <>
          <div className="flex justify-between text-green-700">
            <span>
              Advance paid
              {selected.advanceMethod &&
                ` (${ADVANCE_METHODS.find((m) => m.value === selected.advanceMethod)?.label ?? selected.advanceMethod}${selected.advanceTrxId ? ` · ${selected.advanceTrxId}` : ""})`}
            </span>
            <span>− {money(advance)}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-amber-500/10 px-3 py-2 text-base font-bold text-amber-700">
            <span>Collect on delivery</span>
            <span>{money(due)}</span>
          </div>
        </>
      )}
    </div>
  );
}