/* eslint-disable @next/next/no-img-element */
import { Copy, Pencil, ShoppingBag, Trash2, Undo2 } from "lucide-react";
import { money } from "../lib";
import type { Order } from "../lib";
import AddJerseyPanel from "../AddJerseyPanel";
import type { AddedItem } from "../AddJerseyPanel";
import { Chip, ItemLine } from "./OrderBits";
import { SIZE_OPTIONS, inputCls, type Draft } from "./editShared";

export default function ItemsList({
  selected,
  editing,
  canEdit,
  draft,
  added,
  onStartEdit,
  onCopyNote,
  onField,
  onChangeSize,
  onToggleRemove,
  onRemoveAdded,
  onAddJersey,
}: {
  selected: Order;
  editing: boolean;
  canEdit: boolean;
  draft: Draft[];
  added: AddedItem[];
  onStartEdit: () => void;
  onCopyNote: (order: Order) => void;
  onField: (i: number, key: keyof Draft, value: string) => void;
  onChangeSize: (i: number, size: string) => void;
  onToggleRemove: (i: number) => void;
  onRemoveAdded: (i: number) => void;
  onAddJersey: (item: AddedItem) => void;
}) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-semibold">Order Items</h3>
        <div className="flex gap-2">
          {canEdit && !editing && (
            <button
              type="button"
              onClick={onStartEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-secondary"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => onCopyNote(selected)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-secondary"
          >
            <Copy className="h-3.5 w-3.5" /> Copy for printing
          </button>
        </div>
      </div>

      <div className="space-y-3 border-t border-border/60 pt-3">
        {selected.items.map((item, i) => {
          const addOns = item.addOnsPrice ?? 0;
          return (
            <div
              key={i}
              className={`flex gap-3 ${editing && draft[i]?.removed ? "opacity-50" : ""}`}
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-secondary">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ShoppingBag className="h-5 w-5 opacity-40" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <ItemLine order={selected} item={item} />

                {editing && draft[i]?.removed ? (
                  <p className="pt-1 text-xs font-semibold text-red-600">
                    Will be removed when you save
                  </p>
                ) : editing && draft[i] ? (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <label className="text-xs text-muted-foreground">
                      Size
                      <select
                        value={draft[i].size}
                        disabled={!!item.combo?.length} // combo sizes are fixed
                        onChange={(e) => onChangeSize(i, e.target.value)}
                        className={`${inputCls} mt-0.5`}
                      >
                        <option value="">–</option>
                        {Array.from(
                          new Set([
                            ...(draft[i].size ? [draft[i].size] : []),
                            ...SIZE_OPTIONS,
                          ]),
                        ).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-muted-foreground">
                      Qty
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={draft[i].quantity}
                        onChange={(e) => onField(i, "quantity", e.target.value)}
                        className={`${inputCls} mt-0.5`}
                      />
                    </label>
                    <label className="text-xs text-muted-foreground">
                      Unit price ৳
                      <input
                        type="number"
                        min={0}
                        value={draft[i].price}
                        onChange={(e) => onField(i, "price", e.target.value)}
                        className={`${inputCls} mt-0.5`}
                      />
                    </label>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {item.basePrice !== undefined
                      ? `${money(item.basePrice)}${(item.sizeExtra ?? 0) > 0 ? ` + ${money(item.sizeExtra ?? 0)} size` : ""}${addOns > 0 ? ` + ${money(addOns)} add-ons` : ""} each`
                      : `${money(item.price)} each`}
                  </p>
                )}
              </div>

              {!editing && (
                <p className="shrink-0 text-sm font-semibold">
                  {money(item.price * item.quantity)}
                </p>
              )}
              {editing && draft[i] && (
                <button
                  type="button"
                  onClick={() => onToggleRemove(i)}
                  aria-label={draft[i].removed ? "Undo remove" : "Remove jersey"}
                  title={draft[i].removed ? "Undo" : "Remove jersey"}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    draft[i].removed
                      ? "text-primary hover:bg-secondary"
                      : "text-red-600 hover:bg-red-500/10"
                  }`}
                >
                  {draft[i].removed ? (
                    <Undo2 className="h-4 w-4" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* New jerseys (editing only) */}
      {editing && (
        <div className="mt-3 space-y-3">
          {added.map((a, i) => (
            <div key={i} className="flex gap-3 rounded-xl bg-primary/5 p-2">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-secondary">
                {a.image ? (
                  <img src={a.image} alt={a.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ShoppingBag className="h-5 w-5 opacity-40" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-sm">
                  <span className="font-medium">{a.name}</span>
                  <Chip accent>New</Chip>
                  {a.size && <Chip>Size {a.size}</Chip>}
                  <Chip>× {a.input.quantity}</Chip>
                  {a.input.uclPatch && <Chip accent>UCL patch</Chip>}
                  {(a.input.customName || a.input.customNumber) && (
                    <Chip accent>
                      Print: {[a.input.customName, a.input.customNumber].filter(Boolean).join(" ")}
                    </Chip>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{money(a.unit)} each</p>
              </div>
              <div className="flex shrink-0 flex-col items-end justify-between">
                <p className="text-sm font-semibold">{money(a.unit * a.input.quantity)}</p>
                <button
                  type="button"
                  onClick={() => onRemoveAdded(i)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <AddJerseyPanel
            isPreorder={!!selected.isPreorder}
            onAdd={onAddJersey}
          />
        </div>
      )}
    </>
  );
}