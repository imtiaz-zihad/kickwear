"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { BD_PHONE_REGEX, type Order } from "./lib";
import SearchForm from "./SearchForm";
import { OrderSkeleton, Results } from "./Results";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function TrackOrderPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchedPhone, setSearchedPhone] = useState("");
  const [error, setError] = useState("");

  const handleTrack = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (loading) return;

    if (!BD_PHONE_REGEX.test(phone)) {
      setError("Enter a valid 11-digit mobile number (01XXXXXXXXX)");
      return;
    }

    setError("");
    setLoading(true);
    setSearched(false);

    try {
      const res = await fetch(`${BASE_URL}/orders/track/${phone}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Could not load your orders. Please try again.");
      }

      setOrders(Array.isArray(data) ? data : []);
      setSearchedPhone(phone);
      setSearched(true);
    } catch (err) {
      setOrders([]);
      setSearched(false);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/50 to-background px-4 py-10 md:py-14">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <MapPin className="h-6 w-6 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">Track Your Order</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the phone number you used to order and see where your jersey is.
          </p>
        </div>

        <SearchForm
          phone={phone}
          setPhone={setPhone}
          error={error}
          clearError={() => setError("")}
          loading={loading}
          onSubmit={handleTrack}
        />

        {/* Loading */}
        {loading && (
          <div className="space-y-5">
            <OrderSkeleton />
          </div>
        )}

        {/* Results */}
        {!loading && searched && (
          <Results orders={orders} searchedPhone={searchedPhone} />
        )}
      </div>
    </div>
  );
}