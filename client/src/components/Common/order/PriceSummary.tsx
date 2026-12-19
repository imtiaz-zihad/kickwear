import { Row } from "./FormParts";

export default function PriceSummary({
  quantity,
  basePrice,
  itemLabel = "Jersey",
  size,
  sizeExtraPrice,
  uclActive,
  uclPrice,
  printActive,
  printPrice,
  deliveryCharge,
  total,
}: {
  quantity: number;
  basePrice: number;
  itemLabel?: string; // "Jersey" or "Combo"
  size: string | null; // null for combos (several sizes)
  sizeExtraPrice: number;
  uclActive: boolean;
  uclPrice: number;
  printActive: boolean;
  printPrice: number;
  deliveryCharge: number;
  total: number;
}) {
  return (
    <div className="space-y-1.5 rounded-xl bg-secondary/60 p-4 text-sm">
      <Row label={`${itemLabel} × ${quantity}`} value={basePrice * quantity} />
      {sizeExtraPrice > 0 && (
        <Row
          label={size ? `Size ${size} extra × ${quantity}` : `Size extra × ${quantity}`}
          value={sizeExtraPrice * quantity}
        />
      )}
      {uclActive && (
        <Row label={`UCL patch × ${quantity}`} value={uclPrice * quantity} />
      )}
      {printActive && (
        <Row
          label={`Name & number × ${quantity}`}
          value={printPrice * quantity}
        />
      )}
      <Row label="Delivery" value={deliveryCharge} />
      <Row label="Total (Cash on Delivery)" value={total} strong />
    </div>
  );
}