import { money } from "./constants";

export function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${
        strong
          ? "border-t border-border/60 pt-2 text-base font-bold"
          : "text-muted-foreground"
      }`}
    >
      <span>{label}</span>
      <span className={strong ? "text-primary" : ""}>{money(value)}</span>
    </div>
  );
}

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

// text-base on phone stops iOS from zooming into the field
export const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-background px-3.5 py-3 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:text-sm ${
    hasError ? "border-red-500" : "border-border"
  }`;