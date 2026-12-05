import { Check } from "lucide-react";
import { money } from "./constants";

// Compact toggle card (two sit side by side)
export default function AddOn({
  title,
  description,
  price,
  checked,
  onToggle,
}: {
  title: string;
  description: string;
  price: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex h-full flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors ${
        checked
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-primary/50"
      }`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            checked
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border"
          }`}
        >
          {checked && <Check className="h-3.5 w-3.5" />}
        </span>
        <span className="text-sm font-semibold leading-tight">{title}</span>
      </span>
      <span className="text-xs text-muted-foreground">{description}</span>
      <span className="mt-auto pt-1 text-sm font-semibold text-primary">
        +{money(price)}
      </span>
    </button>
  );
}