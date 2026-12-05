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

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// "2026-11-29" -> { day: "29", month: "Nov" }
const parts = (iso: string) => ({
  day: String(Number(iso.slice(8, 10))),
  month: MONTHS[Number(iso.slice(5, 7)) - 1],
});

// Add up several days (used for "Last 3 days", so no server change is needed)
const sumDays = (days: Totals[]): Totals =>
  days.reduce(
    (a, d) => ({
      orders: a.orders + d.orders,
      cancelled: a.cancelled + d.cancelled,
      sales: a.sales + d.sales,
    }),
    { orders: 0, cancelled: 0, sales: 0 },
  );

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
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <Card label="Today" t={data?.summary.today} />
        <Card label="Yesterday" t={data?.summary.yesterday} />
        <Card
          label="Last 3 days"
          t={data ? sumDays(data.days.slice(0, 3)) : undefined}
        />

        <Card label="Last 7 days" t={data?.summary.last7} />
        <Card label="Last 30 days" t={data?.summary.last30} />
        <Card label="All time" t={data?.summary.allTime} />
      </div>

      {/* bars: last 30 days, oldest on the left; the date is under each bar */}
      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card p-4">
        <div className="min-w-160">
          <div
            className="flex h-32 items-end gap-1"
            role="img"
            aria-label="Orders per day, last 30 days"
          >
            {oldestFirst.map((d) => {
              const { day, month } = parts(d.date);
              return (
                <div
                  key={d.date}
                  className="flex h-full flex-1 flex-col justify-end"
                  title={`${day} ${month}: ${d.orders} order(s), ${d.cancelled} cancelled, ${money(d.sales)}`}
                >
                  <div
                    className="w-full rounded-t bg-primary/80"
                    style={{
                      height: `${(d.orders / max) * 100}%`,
                      minHeight: d.orders ? 4 : 0,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-1 flex gap-1">
            {oldestFirst.map((d, i) => {
              const { day, month } = parts(d.date);
              const isToday = i === oldestFirst.length - 1;
              return (
                <div key={d.date} className="flex-1 text-center leading-none">
                  <span
                    className={`block text-[11px] ${isToday ? "font-bold" : "text-muted-foreground"}`}
                  >
                    {day}
                  </span>
                  <span className="mt-0.5 block h-3 text-[10px] text-muted-foreground">
                    {i === 0 || day === "1" ? month : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
