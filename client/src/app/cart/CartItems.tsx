import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { MAX_QTY, hasPrint, lineTotal, type CartLine } from "@/lib/cart";
import { money } from "./lib";

export default function CartItems({
  lines,
  updateQty,
  remove,
}: {
  lines: CartLine[];
  updateQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
}) {
  return (
    <>
      <ul className="space-y-3">
        {lines.map((l) => (
          <li
            key={l.key}
            className="flex gap-4 rounded-2xl border border-border/60 bg-card p-3 md:p-4"
          >
            <Link
              href={`/product/${l.productId}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary"
            >
              {l.image ? (
                <Image
                  src={l.image}
                  alt={l.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ShoppingBag className="h-6 w-6 opacity-40" />
                </div>
              )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/product/${l.productId}`}
                  className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary md:text-base"
                >
                  {l.name}
                </Link>
                <button
                  type="button"
                  onClick={() => remove(l.key)}
                  aria-label={`Remove ${l.name}`}
                  className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                {l.preorder && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700">
                    Pre-order
                  </span>
                )}
                {l.comboNames?.length && l.comboSizes?.length
                  ? l.comboNames.map((n, i) => (
                      <span
                        key={`${n}-${i}`}
                        className="rounded-full bg-secondary px-2 py-0.5 font-medium"
                      >
                        {n} · {l.comboSizes?.[i]}
                      </span>
                    ))
                  : l.size && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 font-medium">
                        Size {l.size}
                      </span>
                    )}
                {l.uclPatch && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                    UCL patch
                  </span>
                )}
                {hasPrint(l) && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                    Print: {[l.customName, l.customNumber].filter(Boolean).join(" ")}
                  </span>
                )}
              </div>

              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-xl border border-border">
                  <button
                    type="button"
                    onClick={() => updateQty(l.key, l.quantity - 1)}
                    disabled={l.quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-9 w-9 items-center justify-center rounded-l-xl hover:bg-secondary disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {l.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(l.key, l.quantity + 1)}
                    disabled={l.quantity >= MAX_QTY}
                    aria-label="Increase quantity"
                    className="flex h-9 w-9 items-center justify-center rounded-r-xl hover:bg-secondary disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <span className="font-bold text-primary">{money(lineTotal(l))}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Link
        href="/"
        className="inline-block text-sm font-medium text-primary hover:underline"
      >
        + Add more jerseys
      </Link>
    </>
  );
}