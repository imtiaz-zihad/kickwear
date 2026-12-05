import { ArrowRight } from "lucide-react";
import { money } from "../orders/lib";
import { LABEL, type Partner } from "./lib";

export default function SettleBanner({
  settle,
}: {
  settle: { from: Partner; to: Partner; amount: number };
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
      <span className="font-semibold text-muted-foreground">
        To settle up
      </span>
      <span className="flex items-center gap-2 font-semibold">
        {LABEL[settle.from]}
        <ArrowRight className="h-4 w-4 text-primary" />
        {LABEL[settle.to]}
      </span>
      <span className="ml-auto text-base font-bold text-primary">
        {money(settle.amount)}
      </span>
    </div>
  );
}