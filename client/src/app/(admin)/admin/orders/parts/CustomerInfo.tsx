import { MessageCircle, Phone } from "lucide-react";
import {
  STATUSES,
  STATUS_BADGE,
  areaLabel,
  getArea,
  orderWhatsAppText,
} from "../lib";
import type { Order, OrderStatus } from "../lib";
import HistoryBadges, { type History } from "./HistoryBadges";

export default function CustomerInfo({
  selected,
  history,
  updatingId,
  onChangeStatus,
}: {
  selected: Order;
  history: History | null;
  updatingId: string | null;
  onChangeStatus: (order: Order, status: OrderStatus) => void;
}) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-3 text-sm">
      <div className="rounded-xl bg-secondary/60 p-3">
        <p className="text-xs text-muted-foreground">Name</p>
        <p className="font-semibold">{selected.customerName}</p>
        <HistoryBadges h={history} />
      </div>

      <div className="rounded-xl bg-secondary/60 p-3">
        <p className="text-xs text-muted-foreground">Phone</p>
        <p className="font-semibold">{selected.phone}</p>
        <div className="mt-1.5 flex gap-3 text-xs font-semibold">
          <a
            href={`tel:${selected.phone}`}
            className="inline-flex items-center gap-1 text-primary"
          >
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
          <a
            href={`https://wa.me/88${selected.phone}?text=${encodeURIComponent(orderWhatsAppText(selected))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-green-600"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
        </div>
      </div>

      <div className="col-span-2 rounded-xl bg-secondary/60 p-3">
        <p className="text-xs text-muted-foreground">Address</p>
        <p className="font-semibold">{selected.address}</p>
      </div>

      <div className="rounded-xl bg-secondary/60 p-3">
        <p className="text-xs text-muted-foreground">Area</p>
        <p
          className={`font-semibold ${
            getArea(selected) === "dhaka"
              ? "text-green-600"
              : "text-red-500"
          }`}
        >
          {areaLabel(getArea(selected))}
        </p>
      </div>

      <div className="rounded-xl bg-secondary/60 p-3">
        <p className="mb-1 text-xs text-muted-foreground">Status</p>
        <select
          value={selected.status}
          disabled={updatingId === selected._id}
          onChange={(e) =>
            onChangeStatus(selected, e.target.value as OrderStatus)
          }
          className={`h-8 w-full rounded-lg border border-border px-2 text-sm font-medium disabled:opacity-50 ${
            STATUS_BADGE[selected.status] ?? ""
          }`}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
    </div>
  );
}