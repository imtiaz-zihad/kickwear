import { Row } from "./FormParts";

export default function PriceSummary({
  quantity,
  basePrice,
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
  size: string | null;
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
      <Row label={`Jersey × ${quantity}`} value={basePrice * quantity} />
      {sizeExtraPrice > 0 && (
        <Row
          label={`Size ${size} extra × ${quantity}`}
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