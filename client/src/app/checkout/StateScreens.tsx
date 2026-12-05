import Link from "next/link";
import { Loader2, ShoppingBag } from "lucide-react";

export function LoadingView() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      Loading your order…
    </div>
  );
}

export function EmptyView({ isError }: { isError: boolean }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <ShoppingBag className="mb-4 h-12 w-12 text-muted-foreground/40" />
      <h1 className="text-xl font-bold">
        {isError ? "Could not load your order" : "No product selected"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isError
          ? "Please check your connection and try again."
          : "Choose a jersey and press Order Now to start checkout."}
      </p>
      <div className="mt-6 flex gap-3">
        {isError && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-xl border border-border px-5 text-sm font-semibold hover:bg-secondary"
          >
            Try again
          </button>
        )}
        <Link
          href="/"
          className="flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}