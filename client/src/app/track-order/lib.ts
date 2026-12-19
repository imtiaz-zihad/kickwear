import {
  CheckCircle,
  Clock,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { orderLabel } from "@/lib/orderLabel";

export const WHATSAPP_NUMBER = "8801894302115";
export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export const STATUS_STEPS = [
  "Pending",
  "Confirmed",
  "Collecting",
  "Shipped",
  "Delivered",
] as const;

// Customers see "Preparing" (admin calls this step "Collecting")
export const STEP_LABEL: Partial<Record<string, string>> = {
  Collecting: "Preparing",
};
export type Step = (typeof STATUS_STEPS)[number];
export type Status = Step | "Cancelled";

export const STATUS_INFO: Record<
  Status,
  { icon: typeof Clock; badge: string; message: string; preorderMessage?: string }
> = {
  Pending: {
    icon: Clock,
    badge: "bg-yellow-100 text-yellow-700",
    message: "We received your order. We will call you shortly to confirm it.",
    preorderMessage:
      "We received your pre-order. We will call you shortly to confirm it.",
  },
  Confirmed: {
    icon: CheckCircle,
    badge: "bg-blue-100 text-blue-700",
    message: "Your order is confirmed and is being prepared.",
    preorderMessage:
      "Your pre-order is confirmed. We will ship it as soon as the jersey arrives.",
  },
  Collecting: {
    icon: ShoppingBag,
    badge: "bg-violet-100 text-violet-700",
    message: "We are getting your jersey ready. It will be shipped soon.",
    preorderMessage:
      "We are arranging your pre-ordered jersey. We will ship it as soon as it is ready.",
  },
  Shipped: {
    icon: Truck,
    badge: "bg-orange-100 text-orange-700",
    message: "Your order is on its way to you.",
  },
  Delivered: {
    icon: Package,
    badge: "bg-green-100 text-green-700",
    message: "Delivered. Thank you for shopping with us!",
  },
  Cancelled: {
    icon: XCircle,
    badge: "bg-red-100 text-red-700",
    message: "This order was cancelled. Contact us if you need help.",
  },
};

export type OrderItem = {
  name: string;
  image?: string | null;
  size?: string | null;
  combo?: { name: string; size: string }[]; // combo only: size of each jersey
  quantity: number;
  price: number; // final price per unit
  uclPatch?: boolean;
  customName?: string | null;
  customNumber?: string | null;
};

export type Order = {
  _id: string;
  orderNo?: number;
  customerName: string; // masked by the server
  deliveryArea?: "dhaka" | "outside";
  size?: string | null; // legacy: old orders kept one size here
  items: OrderItem[];
  totalPrice: number;
  deliveryCharge: number;
  advancePaid?: number;
  status: Status;
  isPreorder?: boolean;
  preorderNote?: string;
  trackingCode?: string; // courier tracking code, once the parcel is sent
  createdAt: string;
};

export const money = (n: number) => `৳${(n ?? 0).toLocaleString()}`;
export const shortId = (o: Order) => orderLabel(o);
export const printText = (i: OrderItem) =>
  [i.customName, i.customNumber].filter(Boolean).join(" ");