import type { DeliveryArea } from "@/services/api";

// Mirrors the backend default. The backend recalculates the real price.
export const DEFAULT_ADDON_PRICE = 200;

// Same number as Navbar/Footer (international format, no "+")
export const CONTACT_NUMBER = "8801894302115";

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

// "+8801712345678" / "8801712345678" / "01712345678" -> "01712345678"
export const normalizePhone = (v: string) => {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("880")) d = d.slice(2);
  return d.slice(0, 11);
};

// Display only. The server recalculates the real prices.
export const DELIVERY: Record<DeliveryArea, { label: string; hint: string; charge: number }> = {
  dhaka: { label: "Inside Dhaka", hint: "Dhaka city", charge: 70 },
  outside: { label: "Outside Dhaka", hint: "All over Bangladesh", charge: 130 },
};

export type Errors = {
  size?: string;
  print?: string;
  customerName?: string;
  phone?: string;
  address?: string;
};

export type DeliveryForm = {
  customerName: string;
  phone: string;
  address: string;
  deliveryArea: DeliveryArea;
};

export const money = (n: number) => `৳${n.toLocaleString()}`;