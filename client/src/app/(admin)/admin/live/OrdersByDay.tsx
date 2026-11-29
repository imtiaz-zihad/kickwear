"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, money } from "../orders/lib";

type Totals = { orders: number; cancelled: number; sales: number };
type Day = Totals & { date: string };
type OrderStats = {
  days: Day[]; // newest first, last 30 days
  summary: {
    today: Totals;
    yesterday: Totals;
    last7: Totals;
    last30: Totals;
    allTime: Totals;
  };
};

const niceDate = (iso: string) =>
  new Date(`${iso}T12:00:00+06:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  });

function Card({ label, t }: { label: string; t?: Totals }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold">{t ? t.orders : "–"}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {t ? `${t.cancelled} cancelled · ${money(t.sales)}` : " "}
      </p>
    </div>
  );
}

export default function OrdersByDay() {
  const [data, setData] = useState<OrderStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api<OrderStats>("/live/orders"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load order stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const days = data?.days ?? [];
  const max = Math.max(1, ...days.map((d) => d.orders));
  const oldestFirst = [...days].reverse();

  const th = "px-4 py-3 font-semibold";

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Orders by day</h2>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Card label="Today" t={data?.summary.today} />
        <Card label="Yesterday" t={data?.summary.yesterday} />
        <Card label="Last 7 days" t={data?.summary.last7} />
        <Card label="Last 30 days" t={data?.summary.last30} />
        <Card label="All time" t={data?.summary.allTime} />
      </div>

      {/* bars: last 30 days, oldest on the left */}
      <div className="rounded-2xl border border-border/60 bg-card p-4">
        <div className="flex h-32 items-end gap-1" role="img" aria-label="Orders per day, last 30 days">
          {oldestFirst.map((d) => (
            <div
              key={d.date}
              className="flex h-full flex-1 flex-col justify-end"
              title={`${niceDate(d.date)}: ${d.orders} order(s)`}
            >
              <div
                className="w-full rounded-t bg-primary/80"
                style={{ height: `${(d.orders / max) * 100}%`, minHeight: d.orders ? 4 : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{oldestFirst[0] ? niceDate(oldestFirst[0].date) : ""}</span>
          <span>{oldestFirst.length ? "Today" : ""}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className={th}>Date</th>
              <th className={`${th} text-right`}>Orders</th>
              <th className={`${th} text-right`}>Cancelled</th>
              <th className={`${th} text-right`}>Sales</th>
            </tr>
          </thead>
          <tbody>
            {data && days.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                  No orders yet
                </td>
              </tr>
            )}
            {days.map((d) => (
              <tr key={d.date} className="border-t border-border/50">
                <td className="px-4 py-2.5">{niceDate(d.date)}</td>
                <td className="px-4 py-2.5 text-right font-semibold">{d.orders}</td>
                <td className="px-4 py-2.5 text-right text-muted-foreground">{d.cancelled}</td>
                <td className="px-4 py-2.5 text-right">{money(d.sales)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Sales = total of orders that are not cancelled. Days follow Bangladesh time.
      </p>
    </section>
  );
}