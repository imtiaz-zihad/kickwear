export type History = {
  total: number;
  delivered: number;
  cancelled: number;
  open: number;
};

// what this customer did before (from the phone number)
export default function HistoryBadges({ h }: { h: History | null }) {
  if (!h) return null;
  if (h.total === 0) {
    return (
      <div className="mt-1.5">
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
          New customer
        </span>
      </div>
    );
  }
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {h.delivered > 0 && (
        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
          {h.delivered} Delivered
        </span>
      )}
      {h.cancelled > 0 && (
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
          {h.cancelled} Cancelled
        </span>
      )}
      {h.open > 0 && (
        <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700">
          {h.open} Open
        </span>
      )}
    </div>
  );
}