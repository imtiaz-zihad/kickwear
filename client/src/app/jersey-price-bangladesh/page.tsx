// src/app/jersey-price-bangladesh/page.tsx
// SEO landing page for searches like "football jersey price in Bangladesh".
// Prices come live from the products, so they never go out of date.
import type { Metadata } from "next";
import Link from "next/link";
import { getAllProducts } from "@/lib/allProducts";
import JsonLd from "@/components/Common/JsonLd";
import type { Product } from "@/types/product";

export const revalidate = 3600;

const DELIVERY_DHAKA = 70;
const DELIVERY_OUTSIDE = 130;

const CATEGORY_LABEL: Record<string, { en: string; bn: string }> = {
  "club-jersey": { en: "Club Jerseys", bn: "ক্লাব জার্সি" },
  "country-jersey": { en: "Country Jerseys", bn: "কান্ট্রি জার্সি" },
  retro: { en: "Retro Jerseys", bn: "রেট্রো জার্সি" },
  jacket: { en: "Jackets", bn: "জ্যাকেট" },
  "kids-set": { en: "Kids Sets", bn: "কিডস সেট" },
};

const money = (n: number) => `৳${n.toLocaleString()}`;

const formatSlug = (slug: string) =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export const metadata: Metadata = {
  title: "Football Jersey Price in Bangladesh 2026 | জার্সির দাম",
  description:
    "Football jersey price list in Bangladesh: club, country and retro jerseys, half and full sleeve. Cash on delivery all over Bangladesh. জার্সির দাম কত? পুরো তালিকা।",
  alternates: { canonical: "/jersey-price-bangladesh" },
};

type Row = { team: string; half?: number; full?: number; other?: number };

// Cheapest price per team, split by sleeve
function buildRows(products: Product[]): Row[] {
  const map = new Map<string, Row>();
  for (const p of products) {
    const team = p.subcategory ? formatSlug(p.subcategory) : "Other";
    const row = map.get(team) ?? { team };
    const key = p.sleeve === "half" ? "half" : p.sleeve === "full" ? "full" : "other";
    const price = p.discountedPrice;
    row[key] = row[key] === undefined ? price : Math.min(row[key]!, price);
    map.set(team, row);
  }
  return [...map.values()].sort((a, b) => a.team.localeCompare(b.team));
}

export default async function JerseyPricePage() {
  const products = await getAllProducts();

  const byCategory = new Map<string, Product[]>();
  for (const p of products) {
    byCategory.set(p.category, [...(byCategory.get(p.category) ?? []), p]);
  }

  const prices = products.map((p) => p.discountedPrice).filter((n) => n > 0);
  const lowest = prices.length ? Math.min(...prices) : null;

  const faqs = [
    {
      q: "Football jersey-র দাম কত? / What is the price of a football jersey in Bangladesh?",
      a: lowest
        ? `Kickwear-এ jersey-র দাম ${money(lowest)} থেকে শুরু। Team, sleeve ও season অনুযায়ী দাম আলাদা। নিচের তালিকায় সব দাম দেওয়া আছে।`
        : "Team, sleeve ও season অনুযায়ী দাম আলাদা। নিচের তালিকায় সব দাম দেওয়া আছে।",
    },
    {
      q: "Cash on Delivery আছে কি?",
      a: "হ্যাঁ, সারা বাংলাদেশে Cash on Delivery। Parcel হাতে পেয়ে খুলে দেখে টাকা দিন।",
    },
    {
      q: "Delivery charge কত?",
      a: `ঢাকার ভেতরে ${money(DELIVERY_DHAKA)}, ঢাকার বাইরে ${money(DELIVERY_OUTSIDE)}।`,
    },
    {
      q: "Size না মিললে exchange করা যাবে?",
      a: "হ্যাঁ, jersey হাতে পাওয়ার ৩ দিনের মধ্যে size exchange করা যায় (unworn, tag সহ, stock থাকলে)। বিস্তারিত Return Policy page-এ।",
    },
  ];

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <JsonLd data={faqLd} />

      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold md:text-4xl">
          Football Jersey Price in Bangladesh 2026
          <span className="mt-1 block text-xl font-semibold text-muted-foreground md:text-2xl">
            জার্সির দাম
          </span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Looking for the price of a football jersey in Bangladesh? Here is the full Kickwear
          price list for club, country and retro jerseys. Cash on Delivery all over Bangladesh.
          {lowest ? ` Prices start from ${money(lowest)}.` : ""}
        </p>
      </header>

      <div className="space-y-8">
        {[...byCategory.entries()].map(([category, list]) => {
          const label = CATEGORY_LABEL[category];
          const rows = buildRows(list);
          const hasSleeve = list.some((p) => p.sleeve);

          return (
            <section key={category} aria-labelledby={`cat-${category}`}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 id={`cat-${category}`} className="text-xl font-bold">
                  {label ? `${label.en} · ${label.bn}` : formatSlug(category)}
                </h2>
                <Link
                  href={`/category/${category}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Shop all
                </Link>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-secondary/60 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Team</th>
                      {hasSleeve ? (
                        <>
                          <th className="px-4 py-3 font-semibold">Half sleeve</th>
                          <th className="px-4 py-3 font-semibold">Full sleeve</th>
                        </>
                      ) : (
                        <th className="px-4 py-3 font-semibold">Price</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.team} className="border-t border-border/60">
                        <td className="px-4 py-3 font-medium">{r.team}</td>
                        {hasSleeve ? (
                          <>
                            <td className="px-4 py-3">{r.half ? money(r.half) : "—"}</td>
                            <td className="px-4 py-3">{r.full ? money(r.full) : "—"}</td>
                          </>
                        ) : (
                          <td className="px-4 py-3">
                            {r.other ? money(r.other) : "—"}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Lowest price shown for each team. Exact price is on the product page.
              </p>
            </section>
          );
        })}

        <section className="rounded-2xl border border-border/60 bg-card p-5">
          <h2 className="mb-3 text-xl font-bold">Delivery charge · ডেলিভারি চার্জ</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Inside Dhaka (ঢাকার ভেতরে): {money(DELIVERY_DHAKA)}</li>
            <li>Outside Dhaka (ঢাকার বাইরে): {money(DELIVERY_OUTSIDE)}</li>
            <li>Cash on Delivery all over Bangladesh</li>
          </ul>
        </section>

        <section aria-labelledby="faq">
          <h2 id="faq" className="mb-3 text-xl font-bold">
            FAQ
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-border/60 bg-card p-4">
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Read our{" "}
            <Link href="/return-policy" className="font-semibold text-primary hover:underline">
              Return &amp; Exchange Policy
            </Link>{" "}
            or{" "}
            <Link href="/reviews" className="font-semibold text-primary hover:underline">
              customer reviews
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}