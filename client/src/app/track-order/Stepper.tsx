import { Check } from "lucide-react";
import { STATUS_INFO, STATUS_STEPS, STEP_LABEL, type Step } from "./lib";

export default function Stepper({ status }: { status: Step }) {
  const current = Math.max(0, STATUS_STEPS.indexOf(status));

  return (
    <ol className="flex" aria-label="Order progress">
      {STATUS_STEPS.map((step, idx) => {
        const done = idx < current;
        const active = idx === current;
        const reached = idx <= current;
        const Icon = STATUS_INFO[step].icon;

        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center"
          >
            {/* connector to the previous step */}
            {idx !== 0 && (
              <div
                className={`absolute left-[-50%] top-4 h-0.5 w-full ${
                  reached ? "bg-primary" : "bg-border"
                }`}
              />
            )}

            <div
              className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                reached
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
              } ${active ? "ring-4 ring-primary/20" : ""}`}
            >
              {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
            </div>

            <span
              className={`mt-2 text-xs ${
                reached ? "font-semibold text-foreground" : "text-muted-foreground"
              }`}
            >
              {STEP_LABEL[step] ?? step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}