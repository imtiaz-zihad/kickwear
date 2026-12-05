import { Clock } from "lucide-react";

export default function PreorderBanner({ note }: { note: string }) {
  return (
    <div className="mb-6 flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
      <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div className="text-sm">
        <p className="font-semibold text-amber-700">
          Pre-order{note ? ` · ${note}` : ""}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          These jerseys are not in stock yet. We will call you to confirm, and
          deliver after they arrive. In-stock jerseys must be ordered separately.
        </p>
      </div>
    </div>
  );
}