import type { DeliveryArea } from "@/services/api";

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;
export const MAX_QTY = 10;

// "+8801712345678" / "8801712345678" / "01712345678" -> "01712345678"
export const normalizePhone = (v: string) => {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("880")) d = d.slice(2);
  return d.slice(0, 11);
};

// Display only. The server recalculates the real prices.
export const DEFAULT_ADDON_PRICE = 200;
export const DELIVERY: Record<
  DeliveryArea,
  { label: string; hint: string; charge: number }
> = {
  dhaka: { label: "Inside Dhaka", hint: "Dhaka city", charge: 70 },
  outside: { label: "Outside Dhaka", hint: "All over Bangladesh", charge: 130 },
};

export interface StoredOrder {
  productId: string;
  quantity: number;
  size: string | null;
  uclPatch: boolean;
  customName: string | null;
  customNumber: string | null;
}

export type FormErrors = {
  customerName?: string;
  phone?: string;
  address?: string;
};

export type CheckoutForm = {
  customerName: string;
  phone: string;
  address: string;
  deliveryArea: DeliveryArea;
};

export const money = (n: number) => `৳${n.toLocaleString()}`;

const str = (v: unknown): string | null =>
  typeof v === "string" && v.trim() ? v.trim() : null;

// Reads the selection saved by the product page's "Order Now" button
export function readStoredOrder(): StoredOrder | null {
  try {
    const raw = localStorage.getItem("order");
    if (!raw) return null;

    const o = JSON.parse(raw);
    if (!o || typeof o.productId !== "string") return null;

    const qty = Math.floor(Number(o.quantity)) || 1;
    return {
      productId: o.productId,
      quantity: Math.min(MAX_QTY, Math.max(1, qty)),
      size: str(o.size),
      uclPatch: o.uclPatch === true,
      customName: str(o.customName),
      customNumber: str(
        o.customNumber !== null ? String(o.customNumber ?? "") : null,
      ),
    };
  } catch {
    return null;
  }
}