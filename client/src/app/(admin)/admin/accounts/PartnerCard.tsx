import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { money } from "../orders/lib";
import { LABEL, type Partner, type PartnerSummary } from "./lib";

export default function PartnerCard({ partner, s }: { partner: Partner; s: PartnerSummary }) {
  const gets = s.balance > 0;
  const owes = s.balance < 0;

  const tone = gets
    ? {
        pill: "bg-green-600/10 text-green-700",
        amount: "text-green-600",
        label: "Gets",
      }
    : owes
      ? {
          pill: "bg-red-500/10 text-red-600",
          amount: "text-red-600",
          label: "Owes",
        }
      : {
          pill: "bg-secondary text-muted-foreground",
          amount: "text-muted-foreground",
          label: "Settled",
        };

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-base font-bold text-primary">
            {LABEL[partner][0]}
          </span>
          <span className="font-semibold">{LABEL[partner]}</span>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${tone.pill}`}
        >
          {tone.label}
        </span>
      </div>

      <p className={`mt-4 text-3xl font-bold tracking-tight ${tone.amount}`}>
        {money(Math.abs(s.balance))}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-3 text-sm">
        <div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRight className="h-3.5 w-3.5 text-green-600" /> Paid
          </p>
          <p className="font-semibold">{money(s.paid)}</p>
        </div>
        <div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowDownLeft className="h-3.5 w-3.5 text-amber-600" /> Received
          </p>
          <p className="font-semibold">{money(s.received)}</p>
        </div>
      </div>
    </div>
  );
}