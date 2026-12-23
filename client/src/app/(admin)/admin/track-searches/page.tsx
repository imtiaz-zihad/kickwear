"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { api } from "../orders/lib";

type Search = {
  _id: string;
  phone: string;
  searchCount: number;
  firstSearchedAt: string;
  lastSearchedAt: string;
  contacted: boolean;
  orders: number; // orders that exist for this phone right now
  latestStatus: string | null;
  customerName: string;
};

type Tab = "notfound" | "found" | "all";

const ago = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
};

const waText = (s: Search) =>
  s.orders > 0
    ? `আসসালামু আলাইকুম${s.customerName ? ` ${s.customerName}` : ""}, Kick Wear থেকে বলছি। 😊\nআপনি আমাদের ওয়েবসাইটে অর্ডার ট্র্যাক করতে চেয়েছিলেন। আপনার অর্ডারের বর্তমান অবস্থা: ${s.latestStatus}। আর কোনো সাহায্য লাগলে জানাবেন। 🙏`
    : `আসসালামু আলাইকুম, Kick Wear থেকে বলছি। 😊\nআপনি আমাদের ওয়েবসাইটে অর্ডার ট্র্যাক করতে চেয়েছিলেন, কিন্তু এই নম্বরে কোনো অর্ডার পাইনি। আপনি কি অন্য নম্বর দিয়ে অর্ডার করেছিলেন? অর্ডারের নাম বা নম্বর জানালে আমরা দেখে দিচ্ছি। 🙏`;

export default function TrackSearchesPage() {
  const [rows, setRows] = useState<Search[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("notfound");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await api<Search[]>("/track-searches"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () =>
      rows.filter((r) =>
        tab === "notfound" ? r.orders === 0 : tab === "found" ? r.orders > 0 : true,
      ),
    [rows, tab],
  );

  const counts = {
    notfound: rows.filter((r) => r.orders === 0).length,
    found: rows.filter((r) => r.orders > 0).length,
    all: rows.length,
  };

  const toggleContacted = async (r: Search) => {
    setBusyId(r._id);
    try {
      const u = await api<{ contacted: boolean }>(`/track-searches/${r._id}`, {
        method: "PATCH",
        body: JSON.stringify({ contacted: !r.contacted }),
      });
      setRows((p) => p.map((x) => (x._id === r._id ? { ...x, contacted: u.contacted } : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (r: Search) => {
    if (!window.confirm(`Delete ${r.phone}?`)) return;
    setBusyId(r._id);
    try {
      await api(`/track-searches/${r._id}`, { method: "DELETE" });
      setRows((p) => p.filter((x) => x._id !== r._id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(visible.map((r) => r.phone).join("\n"));
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Track searches</h1>
          <p className="text-muted-foreground">
            Numbers customers typed on the Track Order page. &quot;No order found&quot; means they may
            have used a different number.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={copyAll}
            disabled={visible.length === 0}
            className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-secondary disabled:opacity-50"
          >
            Copy numbers
          </button>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-secondary disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["notfound", "No order found"],
            ["found", "Has orders"],
            ["all", "All"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              tab === key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary/50"
            }`}
          >
            {label} <span className="opacity-70">({counts[key]})</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading && rows.length === 0 ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : visible.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">Nothing here</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map((r) => (
            <div
              key={r._id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-card p-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{r.phone}</h3>
                  {r.orders > 0 ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      {r.orders} {r.orders === 1 ? "order" : "orders"} · {r.latestStatus}
                    </span>
                  ) : (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                      No order found
                    </span>
                  )}
                  {r.contacted && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                      Contacted
                    </span>
                  )}
                </div>
                {r.customerName && <p className="text-sm">{r.customerName}</p>}
                <p className="text-sm text-muted-foreground">
                  Searched {r.searchCount} {r.searchCount === 1 ? "time" : "times"} · last{" "}
                  {ago(r.lastSearchedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                <a
                  href={`tel:${r.phone}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
                <a
                  href={`https://wa.me/88${r.phone}?text=${encodeURIComponent(waText(r))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-green-600 hover:bg-secondary"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                <button
                  type="button"
                  disabled={busyId === r._id}
                  onClick={() => toggleContacted(r)}
                  className="h-8 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                >
                  {r.contacted ? "Unmark contacted" : "Mark contacted"}
                </button>
                <button
                  type="button"
                  disabled={busyId === r._id}
                  onClick={() => remove(r)}
                  aria-label="Delete"
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-border text-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}