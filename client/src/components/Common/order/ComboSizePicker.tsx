/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import SizeChart from "../SizeChart";
import { sizeExtra } from "@/lib/sizes";
import { money } from "./constants";

export type ComboSlot = { name: string; image?: string; slug?: string; productId?: string };

// One size choice per jersey inside a combo
export default function ComboSizePicker({
  id,
  slots,
  sizes,
  picked,
  onPick,
  error,
}: {
  id: string;
  slots: ComboSlot[];
  sizes: string[];
  picked: (string | null)[];
  onPick: (index: number, size: string) => void;
  error?: string;
}) {
  return (
    <div id={id} className="scroll-mt-24">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold">
          Choose a size for each jersey ({slots.length})
        </span>
        <SizeChart selectedSize={null} guide="jersey" />
      </div>

      <ul className="space-y-3">
        {slots.map((slot, i) => (
          <li key={`${slot.name}-${i}`} className="rounded-xl border border-border bg-card p-3">
            <div className="mb-2.5 flex items-center gap-3">
              {slot.image ? (
                <img
                  src={slot.image}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="h-12 w-12 shrink-0 rounded-lg bg-secondary" />
              )}
              <p className="min-w-0 flex-1 text-sm font-semibold leading-snug">
                <span className="mr-1 text-muted-foreground">{i + 1}.</span>
                {slot.slug ? (
                  <Link href={`/product/${slot.slug}`} className="hover:underline">
                    {slot.name}
                  </Link>
                ) : (
                  slot.name
                )}
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label={`Size for ${slot.name}`}
              className="flex flex-wrap gap-2"
            >
              {sizes.map((s) => {
                const active = picked[i] === s;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onPick(i, s)}
                    className={`h-9 min-w-11 rounded-lg border px-3 text-sm font-semibold transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/50"
                    }`}
                  >
                    {s}
                    {sizeExtra(s) > 0 && (
                      <span className="ml-1 text-[10px] font-medium opacity-80">
                        +{money(sizeExtra(s))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}