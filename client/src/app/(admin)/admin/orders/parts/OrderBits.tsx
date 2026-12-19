import { itemSize, printText } from "../lib";
import type { Order, OrderItem } from "../lib";

export function Chip({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        accent ? "bg-primary/10 text-primary" : "bg-secondary text-foreground"
      }`}
    >
      {children}
    </span>
  );
}

// What the person making the jersey needs to see
export function ItemLine({ order, item }: { order: Order; item: OrderItem }) {
  const size = itemSize(order, item);
  const print = printText(item);
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="font-medium">{item.name}</span>
      {item.combo?.length
        ? item.combo.map((c, i) => (
            <Chip key={`${c.name}-${i}`}>
              {c.name} · {c.size}
            </Chip>
          ))
        : size && <Chip>Size {size}</Chip>}
      <Chip>× {item.quantity}</Chip>
      {item.uclPatch && <Chip accent>UCL patch</Chip>}
      {print && <Chip accent>Print: {print}</Chip>}
    </div>
  );
}

export function productionNote(order: Order): string {
  return order.items
    .map((item) =>
      [
        item.name,
        item.combo?.length
          ? item.combo.map((c) => `${c.name} ${c.size}`).join(", ")
          : itemSize(order, item) && `Size ${itemSize(order, item)}`,
        `x${item.quantity}`,
        item.uclPatch && "UCL patch",
        printText(item) && `Print: ${printText(item)}`,
      ]
        .filter(Boolean)
        .join(" | "),
    )
    .join("\n");
}