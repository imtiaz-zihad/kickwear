import { Loader2, X } from "lucide-react";
import Segmented from "./Segmented";
import { LABEL, PARTNERS, fieldCls, today, type Form } from "./lib";

export default function EntryModal({
  form,
  set,
  editingId,
  saving,
  formError,
  onSubmit,
  onClose,
}: {
  form: Form;
  set: <K extends keyof Form>(key: K, value: Form[K]) => void;
  editingId: string | null;
  saving: boolean;
  formError: string;
  onSubmit: (ev: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={onSubmit}
        className="relative max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-card p-5 shadow-xl md:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {editingId ? "Edit entry" : "New entry"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium">Partner</span>
          <Segmented
            label="Partner"
            value={form.partner}
            onChange={(v) => set("partner", v)}
            options={PARTNERS.map((p) => ({ value: p, label: LABEL[p] }))}
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium">Type</span>
          <Segmented
            label="Type"
            value={form.type}
            onChange={(v) => set("type", v)}
            options={[
              { value: "paid", label: "Paid" },
              { value: "received", label: "Received" },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            {form.type === "paid"
              ? "Spent or gave money for the business. The business owes them."
              : "Got money on behalf of the business (e.g. COD). They owe the business."}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-amount" className="text-sm font-medium">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">
              ৳
            </span>
            <input
              id="acc-amount"
              type="number"
              min={1}
              inputMode="numeric"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
              placeholder="0"
              className={`${fieldCls} h-12 pl-8 text-lg font-semibold`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-date" className="text-sm font-medium">
            Date
          </label>
          <input
            id="acc-date"
            type="date"
            max={today()}
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            className={fieldCls}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-note" className="text-sm font-medium">
            Note{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <input
            id="acc-note"
            value={form.note}
            maxLength={200}
            onChange={(e) => set("note", e.target.value)}
            placeholder="e.g. Meta ads, jersey stock, COD"
            className={fieldCls}
          />
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-5 w-5 animate-spin" />}
          {editingId ? "Save changes" : "Add entry"}
        </button>
      </form>
    </div>
  );
}