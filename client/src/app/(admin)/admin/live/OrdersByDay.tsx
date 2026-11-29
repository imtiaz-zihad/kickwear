"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, money } from "../orders/lib";

type Day = { date: string; orders: number; cancelled: number; sales: number };
type OrderStats = { days: Day[] }; // newest first, last 30 days

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-11-29" -> { day: "29", month: "Nov" }
const parts = (iso: string) => ({ day: String(Number(iso.slice(8, 10))), month: MONTHS[Number(iso.slice(5, 7)) - 1] });

const BAR_AREA = 120; // px height of the tallest bar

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

  const oldestFirst = [...(data?.days ?? [])].reverse();
  const max = Math.max(1, ...oldestFirst.map((d) => d.orders));

  return (
    <section className="space-y-3">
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

      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card p-4">
        {/* bars for the last 30 days, oldest on the left, today on the right */}
        <div className="flex min-w-180 items-end gap-1.5" role="img" aria-label="Orders per day, last 30 days">
          {oldestFirst.map((d, i) => {
            const { day, month } = parts(d.date);
            const isToday = i === oldestFirst.length - 1;
            const showMonth = i === 0 || day === "1";
            return (
              <div
                key={d.date}
                className="flex flex-1 flex-col items-center"
                title={`${day} ${month}: ${d.orders} order(s), ${d.cancelled} cancelled, ${money(d.sales)}`}
              >
                {/* how many orders */}
                <span className={`mb-1 text-xs font-semibold ${d.orders ? "" : "text-muted-foreground/50"}`}>
                  {d.orders}
                </span>

                {/* the bar */}
                <div className="flex w-full flex-col justify-end" style={{ height: BAR_AREA }}>
                  <div
                    className={`w-full rounded-t ${isToday ? "bg-primary" : "bg-primary/60"}`}
                    style={{ height: Math.round((d.orders / max) * BAR_AREA), minHeight: d.orders ? 4 : 0 }}
                  />
                </div>

                {/* date under the bar */}
                <span className={`mt-1 text-[11px] leading-none ${isToday ? "font-bold" : "text-muted-foreground"}`}>
                  {day}
                </span>
                <span className="mt-0.5 h-3 text-[10px] leading-none text-muted-foreground">
                  {showMonth ? month : ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}