import { Loader2 } from "lucide-react";
import { itemSize, money, shortId } from "../lib";
import type { Order } from "../lib";

export default function MergePanel({
  mergeable,
  mergingId,
  mergeErr,
  onMerge,
}: {
  mergeable: Order[];
  mergingId: string | null;
  mergeErr: string;
  onMerge: (from: Order) => void;
}) {
  return (
    <div className="mt-4 space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3">
      <p className="text-sm font-semibold">
        Same customer has {mergeable.length} other open order
        {mergeable.length > 1 ? "s" : ""}
      </p>
      {mergeable.map((o) => (
        <div
          key={o._id}
          className="flex items-center justify-between gap-3 rounded-lg bg-background p-2 text-sm"
        >
          <div className="min-w-0">
            <p className="font-medium">
              #{shortId(o)} · {o.status} · {money(o.totalPrice)}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {o.items.map((it) => `${it.name}${itemSize(o, it) ? ` (${itemSize(o, it)})` : ""} ×${it.quantity}`).join(", ")}
            </p>
          </div>
          <button
            type="button"
            disabled={mergingId !== null}
            onClick={() => onMerge(o)}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
          >
            {mergingId === o._id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Move here &amp; cancel it
          </button>
        </div>
      ))}
      {mergeErr && (
        <p role="alert" className="rounded-lg bg-red-500/10 p-2 text-xs text-red-600">
          {mergeErr}
        </p>
      )}
    </div>
  );
}