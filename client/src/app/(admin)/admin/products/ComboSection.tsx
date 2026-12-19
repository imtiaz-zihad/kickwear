"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { api, field, money } from "./lib";
import type { Product } from "./lib";
import { ErrorText, Section } from "./FormParts";

type Picked = { id: string; name: string; image: string; price: number | null };

const MAX_JERSEYS = 6;

// Admin picks the jerseys that make up a combo (same jersey can be added twice).
// `initial` = the saved jersey list when editing a combo.
export default function ComboSection({
  initial,
  selfId,
  error,
  onChange,
}: {
  initial: { productId: string; name: string; image?: string }[];
  selfId?: string;
  error?: string;
  // total = regular price of all picked jerseys (null if some price is unknown)
  onChange: (ids: string[], total: number | null) => void;
}) {
  const [picked, setPicked] = useState<Picked[]>(() =>
    initial.map((i) => ({ id: i.productId, name: i.name, image: i.image ?? "", price: null })),
  );
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  // search jerseys by name (waits a moment after typing)
  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api<{ data: Product[] }>(
          `/products?search=${encodeURIComponent(term)}&limit=12`,
        );
        if (!cancelled) {
          setResults(res.data.filter((p) => p.category !== "combo" && p._id !== selfId));
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, selfId]);

  const update = (next: Picked[]) => {
    setPicked(next);
    const known = next.every((p) => p.price !== null);
    onChange(
      next.map((p) => p.id),
      known ? next.reduce((s, p) => s + (p.price ?? 0), 0) : null,
    );
  };

  const add = (p: Product) => {
    if (picked.length >= MAX_JERSEYS) return;
    update([
      ...picked,
      { id: p._id, name: p.name, image: p.images?.[0] ?? "", price: p.discountedPrice },
    ]);
  };

  return (
    <Section title="Jerseys in this combo">
      {picked.length > 0 && (
        <ul className="space-y-2">
          {picked.map((p, i) => (
            <li
              key={`${p.id}-${i}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-2"
            >
              {p.image ? (
                <img src={p.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
              ) : (
                <span className="h-12 w-12 rounded-lg bg-secondary" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{p.name}</span>
                {p.price !== null && (
                  <span className="block text-xs text-muted-foreground">{money(p.price)}</span>
                )}
              </span>
              <button
                type="button"
                aria-label={`Remove ${p.name}`}
                onClick={() => update(picked.filter((_, idx) => idx !== i))}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {picked.length < MAX_JERSEYS && (
        <div>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!e.target.value.trim()) setResults([]);
            }}
            placeholder="Search a jersey to add (e.g. real madrid home)"
            className={field}
          />

          {searching && (
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Searching…
            </p>
          )}

          {results.length > 0 && (
            <ul className="mt-2 max-h-64 divide-y divide-border/60 overflow-y-auto rounded-xl border border-border">
              {results.map((p) => (
                <li key={p._id}>
                  <button
                    type="button"
                    onClick={() => add(p)}
                    className="flex w-full items-center gap-3 p-2 text-left hover:bg-secondary"
                  >
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <span className="h-10 w-10 rounded-lg bg-secondary" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">{p.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {money(p.discountedPrice)}
                      </span>
                    </span>
                    <Plus className="h-4 w-4 shrink-0 text-primary" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Pick 2 to {MAX_JERSEYS} jerseys. The customer chooses a size for each one. Set the combo
        price below (Discount price). Regular price is filled from the jerseys you pick.
      </p>
      <ErrorText>{error}</ErrorText>
    </Section>
  );
}