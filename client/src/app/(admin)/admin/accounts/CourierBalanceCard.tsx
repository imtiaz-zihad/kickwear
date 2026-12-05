"use client";

import { useCallback, useEffect, useState } from "react";
import { api, money } from "../orders/lib";

// Money Steadfast is holding for us
export default function CourierBalanceCard() {
  const [courier, setCourier] = useState<{ balance?: number; error?: string }>({});

  const loadCourier = useCallback(async () => {
    try {
      const r = await api<{ balance: number }>("/accounts/courier-balance");
      setCourier({ balance: r.balance });
    } catch (e) {
      setCourier({ error: e instanceof Error ? e.message : "Could not load" });
    }
  }, []);

  // first load
  useEffect(() => {
    let live = true;
    api<{ balance: number }>("/accounts/courier-balance")
      .then((r) => live && setCourier({ balance: r.balance }))
      .catch(
        (e) =>
          live &&
          setCourier({ error: e instanceof Error ? e.message : "Could not load" }),
      );
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-muted-foreground">
          Steadfast balance
        </p>
        <p className="text-xl font-bold">
          {courier.balance !== undefined
            ? money(courier.balance)
            : courier.error
              ? "Unavailable"
              : "Loading…"}
        </p>
        {courier.error && (
          <p className="text-xs text-red-600">{courier.error}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setCourier({});
          loadCourier();
        }}
        className="h-9 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted"
      >
        Refresh
      </button>
    </div>
  );
}