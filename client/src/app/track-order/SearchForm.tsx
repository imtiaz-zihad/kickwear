import { Loader2, Phone, Search } from "lucide-react";

export default function SearchForm({
  phone,
  setPhone,
  error,
  clearError,
  loading,
  onSubmit,
}: {
  phone: string;
  setPhone: (v: string) => void;
  error: string;
  clearError: () => void;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mb-8 rounded-2xl border border-border/60 bg-card p-4 shadow-sm md:p-5"
    >
      <label htmlFor="track-phone" className="sr-only">
        Mobile number
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="track-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 11));
              clearError();
            }}
            placeholder="01XXXXXXXXX"
            aria-invalid={Boolean(error)}
            className={`h-12 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary ${
              error ? "border-red-500" : "border-border"
            }`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Tracking…
            </>
          ) : (
            <>
              <Search className="h-4 w-4" /> Track
            </>
          )}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}