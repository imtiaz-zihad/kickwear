import SizeChart from "../SizeChart";
import { KIDS_SIZE_CHART, sizeExtra, type SizeGuide } from "@/lib/sizes";
import { money } from "./constants";

export default function SizePicker({
  id,
  sizes,
  size,
  onSelect,
  error,
  guide,
  kidsRow,
  chartRow,
}: {
  id: string;
  sizes: string[];
  size: string | null;
  onSelect: (s: string) => void;
  error?: string;
  guide: SizeGuide;
  kidsRow?: (typeof KIDS_SIZE_CHART)[number];
  chartRow?: { size: string; chest: number; length: number };
}) {
  return (
    <div id={id} className="scroll-mt-24">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold">Size</span>
        <SizeChart selectedSize={size} guide={guide} />
      </div>

      <div
        role="radiogroup"
        aria-label="Select size"
        className="flex flex-wrap gap-2"
      >
        {sizes.map((s) => {
          const active = size === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(s)}
              className={`h-9 min-w-11 rounded-lg border px-3 text-sm font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-primary/50"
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

      {kidsRow && (
        <p className="mt-2 text-sm text-muted-foreground">
          Size {kidsRow.size} (age {kidsRow.age}): Chest {kidsRow.chest} in ·
          Length {kidsRow.length} in{" "}
          <span className="text-xs">(1–2 in variation)</span>
        </p>
      )}

      {chartRow && (
        <p className="mt-2 text-sm text-muted-foreground">
          Size {chartRow.size}: Chest {chartRow.chest} in · Length{" "}
          {chartRow.length} in{" "}
          <span className="text-xs">(1–2 in variation)</span>
        </p>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}