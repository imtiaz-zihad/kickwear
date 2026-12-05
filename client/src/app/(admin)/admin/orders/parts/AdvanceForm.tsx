import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ADVANCE_METHODS, money } from "../lib";
import type { AdvancePayload, Order } from "../lib";
import { inputCls } from "./editShared";

export default function AdvanceForm({
  selected,
  onSaveAdvance,
}: {
  selected: Order;
  onSaveAdvance: (order: Order, payload: AdvancePayload) => Promise<void>;
}) {
  const [advAmount, setAdvAmount] = useState(String(selected.advancePaid ?? 0));
  const [advMethod, setAdvMethod] = useState(selected.advanceMethod ?? "");
  const [advTrx, setAdvTrx] = useState(selected.advanceTrxId ?? "");
  const [advSaving, setAdvSaving] = useState(false);
  const [advErr, setAdvErr] = useState("");

  const saveAdvance = async () => {
    setAdvErr("");
    const amount = Math.round(Number(advAmount));
    if (!Number.isFinite(amount) || amount < 0 || amount > selected.totalPrice) {
      return setAdvErr(`Enter an amount from ৳0 to ${money(selected.totalPrice)}`);
    }
    setAdvSaving(true);
    try {
      await onSaveAdvance(selected, { amount, method: advMethod, trxId: advTrx.trim() });
    } catch (e) {
      setAdvErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setAdvSaving(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-border/60 bg-secondary/40 p-3">
      <p className="text-sm font-semibold">Advance payment</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Amount ৳
          <input
            type="number"
            min={0}
            max={selected.totalPrice}
            value={advAmount}
            onChange={(e) => setAdvAmount(e.target.value)}
            className={`${inputCls} mt-0.5`}
          />
        </label>
        <label className="text-xs text-muted-foreground">
          Method
          <select
            value={advMethod}
            onChange={(e) => setAdvMethod(e.target.value)}
            className={`${inputCls} mt-0.5`}
          >
            <option value="">–</option>
            {ADVANCE_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-2 text-xs text-muted-foreground sm:col-span-1">
          TrxID (optional)
          <input
            value={advTrx}
            maxLength={40}
            onChange={(e) => setAdvTrx(e.target.value)}
            className={`${inputCls} mt-0.5`}
          />
        </label>
      </div>
      {advErr && (
        <p role="alert" className="rounded-lg bg-red-500/10 p-2 text-xs text-red-600">
          {advErr}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Set 0 to remove the advance.
        </p>
        <button
          type="button"
          onClick={saveAdvance}
          disabled={advSaving}
          className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {advSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save advance
        </button>
      </div>
    </div>
  );
}