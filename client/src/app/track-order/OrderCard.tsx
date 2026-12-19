/* eslint-disable @next/next/no-img-element */
import { Clock, MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import Chip from "./Chip";
import Stepper from "./Stepper";
import {
  STATUS_INFO,
  STEP_LABEL,
  WHATSAPP_NUMBER,
  money,
  printText,
  shortId,
  type Order,
  type Step,
} from "./lib";

export default function OrderCard({ order }: { order: Order }) {
  const info = STATUS_INFO[order.status] ?? STATUS_INFO.Pending;
  const cancelled = order.status === "Cancelled";
  const subtotal = order.totalPrice - order.deliveryCharge;
  const advance = order.advancePaid ?? 0;
  const helpMessage = `Hi! I need help with my ${
    order.isPreorder ? "pre-order" : "order"
  } #${shortId(order)} (${order.customerName}).`;

  const message =
    order.isPreorder && info.preorderMessage ? info.preorderMessage : info.message;

  return (
    <article className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
      {/* Top */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 p-5">
        <div>
          <p className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Order #{shortId(order)}
            {order.isPreorder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                <Clock className="h-3 w-3" />
                Pre-order
              </span>
            )}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold">{order.customerName}</h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {order.deliveryArea === "outside" ? "Outside Dhaka" : "Inside Dhaka"}
          </p>
          {order.trackingCode && (
            <p className="mt-1 text-xs text-muted-foreground">
              Courier tracking code:{" "}
              <span className="font-semibold text-foreground">{order.trackingCode}</span>
              {" · "}
              <a
                href="https://steadfast.com.bd/tracking"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                Track on Steadfast
              </a>
            </p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${info.badge}`}>
          {STEP_LABEL[order.status] ?? order.status}
        </span>
      </div>

      {/* Progress */}
      <div className="space-y-4 p-5">
        {!cancelled && <Stepper status={order.status as Step} />}

        {order.isPreorder && order.preorderNote && !cancelled && (
          <p className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/10 px-4 py-2.5 text-center text-sm font-medium text-amber-700">
            <Clock className="h-4 w-4 shrink-0" />
            Expected: {order.preorderNote}
          </p>
        )}

        <p className="rounded-xl bg-secondary/60 px-4 py-3 text-center text-sm text-muted-foreground">
          {message}
        </p>
      </div>

      {/* Items */}
      <div className="space-y-4 border-t border-border/60 p-5">
        {order.items.map((item, i) => {
          const size = item.size ?? order.size ?? null;
          const print = printText(item);
          return (
            <div key={i} className="flex gap-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ShoppingBag className="h-5 w-5 opacity-40" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-medium leading-snug">{item.name}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.combo?.length
                    ? item.combo.map((c, idx) => (
                        <Chip key={`${c.name}-${idx}`}>
                          {c.name} · {c.size}
                        </Chip>
                      ))
                    : size && <Chip>Size {size}</Chip>}
                  <Chip>Qty {item.quantity}</Chip>
                  {item.uclPatch && <Chip accent>UCL patch</Chip>}
                  {print && <Chip accent>Print: {print}</Chip>}
                </div>
              </div>

              <p className="shrink-0 text-sm font-semibold">
                {money(item.price * item.quantity)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Totals */}
      <div className="space-y-1.5 border-t border-border/60 bg-secondary/30 p-5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Delivery</span>
          <span>{money(order.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between pt-1 text-base font-bold">
          <span>{advance > 0 ? "Total" : "Total · Cash on Delivery"}</span>
          <span className="text-primary">{money(order.totalPrice)}</span>
        </div>
        {advance > 0 && (
          <>
            <div className="flex justify-between text-green-700">
              <span>Advance paid</span>
              <span>− {money(advance)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>To pay on delivery</span>
              <span className="text-primary">{money(Math.max(0, order.totalPrice - advance))}</span>
            </div>
          </>
        )}

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(helpMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-green-600 hover:underline"
        >
          <MessageCircle className="h-4 w-4" /> Need help with this order?
        </a>
      </div>
    </article>
  );
}