import Link from "next/link";
import { Loader2, ShoppingBag } from "lucide-react";

export function LoadingView() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      Loading your cart…
    </div>
  );
}

export function EmptyCart() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <ShoppingBag className="mb-4 h-12 w-12 text-muted-foreground/40" />
      <h1 className="text-xl font-bold">Your cart is empty</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick a jersey and press Add to Cart.
      </p>
      <Link
        href="/"
        className="mt-6 flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Continue shopping
      </Link>
    </div>
  );
}