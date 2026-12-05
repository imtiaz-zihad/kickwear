"use client";

import { useEffect, useState } from "react";
import { sizeExtra } from "@/lib/sizes";
import { Loader2, X } from "lucide-react";
import { SOURCE_LABEL, dueAmount, api, itemSize, shortId } from "./lib";
import { RiskPanel } from "./RiskParts";
import { CourierPanel } from "./CourierParts";
import type { AddedItem } from "./AddJerseyPanel";
import type { AdvancePayload, EditPayload, Order, OrderStatus } from "./lib";
import { Chip, ItemLine, productionNote } from "./parts/OrderBits";
import { type History } from "./parts/HistoryBadges";
import CustomerInfo from "./parts/CustomerInfo";
import ItemsList from "./parts/ItemsList";
import OrderSummary from "./parts/OrderSummary";
import MergePanel from "./parts/MergePanel";
import AdvanceForm from "./parts/AdvanceForm";
import { EDITABLE, type Draft } from "./parts/editShared";

// page.tsx imports these from here
export { Chip, ItemLine, productionNote };

export function OrderModal({
  selected,
  orders,
  updatingId,
  onClose,
  onChangeStatus,
  onCopyNote,
  onSaveEdit,
  onSaveAdvance,
  onMerge,
  onRiskChecked,
  onCourierUpdated,
}: {
  selected: Order;
  orders: Order[]; // all loaded orders (to find the same customer's other orders)
  updatingId: string | null;
  onClose: () => void;
  onChangeStatus: (order: Order, status: OrderStatus) => void;
  onCopyNote: (order: Order) => void;
  onSaveEdit: (order: Order, payload: EditPayload) => Promise<void>;
  onSaveAdvance: (order: Order, payload: AdvancePayload) => Promise<void>;
  onMerge: (target: Order, from: Order) => Promise<void>;
  onRiskChecked: (updated: Order) => void;
  onCourierUpdated: (updated: Order, message: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft[]>([]);
  const [added, setAdded] = useState<AddedItem[]>([]); // new jerseys, saved with "Save changes"
  const [mergingId, setMergingId] = useState<string | null>(null);
  const [mergeErr, setMergeErr] = useState("");
  const [delivery, setDelivery] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  // earlier orders of this phone (kept with its phone so it never shows stale data)
  const [hist, setHist] = useState<{ phone: string; data: History } | null>(null);
  const history = hist && hist.phone === selected.phone ? hist.data : null;

  useEffect(() => {
    let live = true;
    api<History>(
      `/orders/history/${selected.phone}?exclude=${selected._id}`,
    )
      .then((data) => live && setHist({ phone: selected.phone, data }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [selected.phone, selected._id]);

  const advance = selected.advancePaid ?? 0;
  const due = dueAmount(selected);

  const canEdit = EDITABLE.includes(selected.status);

  // other orders of the same customer that can be moved into this one
  const mergeable = canEdit
    ? orders.filter(
        (o) =>
          o._id !== selected._id &&
          o.phone === selected.phone &&
          EDITABLE.includes(o.status) &&
          !!o.isPreorder === !!selected.isPreorder &&
          (o.advancePaid ?? 0) === 0,
      )
    : [];

  const merge = async (from: Order) => {
    if (
      !window.confirm(
        `Move all jerseys of order #${shortId(from)} into #${shortId(selected)} and cancel #${shortId(from)}?`,
      )
    ) {
      return;
    }
    setMergeErr("");
    setMergingId(from._id);
    try {
      await onMerge(selected, from);
    } catch (e) {
      setMergeErr(e instanceof Error ? e.message : "Could not merge");
    } finally {
      setMergingId(null);
    }
  };

  const startEdit = () => {
    setDraft(
      selected.items.map((it) => ({
        size: itemSize(selected, it) ?? "",
        quantity: String(it.quantity),
        price: String(it.price),
        extra: it.sizeExtra ?? 0,
        removed: false,
      })),
    );
    setDelivery(String(selected.deliveryCharge));
    setAdded([]);
    setErr("");
    setEditing(true);
  };

  const setField = (i: number, key: keyof Draft, value: string) =>
    setDraft((prev) =>
      prev.map((d, idx) => (idx === i ? { ...d, [key]: value } : d)),
    );

  const toggleRemove = (i: number) =>
    setDraft((prev) =>
      prev.map((d, idx) => (idx === i ? { ...d, removed: !d.removed } : d)),
    );

  // changing the size to / from 3XL or 4XL also moves the unit price
  const changeSize = (i: number, size: string) =>
    setDraft((prev) =>
      prev.map((d, idx) => {
        if (idx !== i) return d;
        const extra = sizeExtra(size);
        const price = Math.max(0, (Number(d.price) || 0) + extra - d.extra);
        return { ...d, size, extra, price: String(price) };
      }),
    );

  // live totals while editing
  const previewSubtotal = editing
    ? draft.reduce(
        (s, d) =>
          d.removed ? s : s + (Number(d.price) || 0) * (Number(d.quantity) || 0),
        0,
      ) + added.reduce((s, a) => s + a.unit * a.input.quantity, 0)
    : selected.totalPrice - selected.deliveryCharge;
  const previewDelivery = editing
    ? Number(delivery) || 0
    : selected.deliveryCharge;

  const save = async () => {
    setErr("");

    if (draft.every((d) => d.removed) && added.length === 0) {
      return setErr(
        "An order needs at least one jersey. Add one, or cancel the order.",
      );
    }

    const items = draft.map((d) => ({
      size: d.size || null,
      quantity: Number(d.quantity),
      price: Number(d.price),
      ...(d.removed && { remove: true }),
    }));
    const kept = items.filter((i) => !i.remove);

    if (
      kept.some(
        (i) =>
          !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20,
      )
    ) {
      return setErr("Quantity must be 1–20");
    }
    if (kept.some((i) => !Number.isFinite(i.price) || i.price < 0)) {
      return setErr("Enter a valid price");
    }
    const d = Number(delivery);
    if (!Number.isFinite(d) || d < 0)
      return setErr("Enter a valid delivery charge");

    setSaving(true);
    try {
      await onSaveEdit(selected, {
        items,
        deliveryCharge: d,
        ...(added.length > 0 && { addItems: added.map((a) => a.input) }),
      });
      setAdded([]);
      setEditing(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order details"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-card p-5 shadow-xl md:p-6"
      >
        <button
          type="button"
          onClick={() => onClose()}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-semibold">Order #{shortId(selected)}</h2>
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{new Date(selected.createdAt).toLocaleString()}</span>
          {selected.source && selected.source !== "web" && (
            <Chip accent>{SOURCE_LABEL[selected.source]}</Chip>
          )}
          {selected.edited && <Chip>Edited</Chip>}
          {selected.isPreorder && <Chip accent>Pre-order</Chip>}
        </div>

        {selected.isPreorder && selected.preorderNote && (
          <p className="mb-4 rounded-xl bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-700">
            Pre-order · {selected.preorderNote}
          </p>
        )}

        <CustomerInfo
          selected={selected}
          history={history}
          updatingId={updatingId}
          onChangeStatus={onChangeStatus}
        />

        <RiskPanel order={selected} onChecked={onRiskChecked} />
        <CourierPanel order={selected} onUpdated={onCourierUpdated} />

        <ItemsList
          selected={selected}
          editing={editing}
          canEdit={canEdit}
          draft={draft}
          added={added}
          onStartEdit={startEdit}
          onCopyNote={onCopyNote}
          onField={setField}
          onChangeSize={changeSize}
          onToggleRemove={toggleRemove}
          onRemoveAdded={(i) => setAdded((prev) => prev.filter((_, idx) => idx !== i))}
          onAddJersey={(item) => setAdded((prev) => [...prev, item])}
        />

        <OrderSummary
          selected={selected}
          editing={editing}
          previewSubtotal={previewSubtotal}
          previewDelivery={previewDelivery}
          delivery={delivery}
          onDeliveryChange={setDelivery}
          advance={advance}
          due={due}
        />

        {/* Same customer ordered twice: move the other order into this one */}
        {!editing && mergeable.length > 0 && (
          <MergePanel
            mergeable={mergeable}
            mergingId={mergingId}
            mergeErr={mergeErr}
            onMerge={merge}
          />
        )}

        {/* Record advance payment */}
        {!editing && <AdvanceForm selected={selected} onSaveAdvance={onSaveAdvance} />}

        {editing && (
          <div className="mt-4 space-y-3">
            {err && (
              <p
                role="alert"
                className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600"
              >
                {err}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setAdded([]);
                  setEditing(false);
                }}
                disabled={saving}
                className="h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}