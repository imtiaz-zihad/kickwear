import type { Metadata } from "next";
import { Suspense } from "react";
import { ShoppingBag } from "lucide-react";

import { getProductsByCategory } from "@/services/api";
import { Product } from "@/types/product";
import CategoryProducts from "@/components/Common/CategoryProducts";

// ✅ Next.js 15: params is a Promise
interface Props {
  params: Promise<{ slug: string }>;
}

// ✅ Revalidate every 60 seconds (ISR)
export const revalidate = 60;

// Keep slugs in sync with Navbar, CategorySection and your DB category values
const CATEGORY_INFO: Record<string, { title: string; description: string }> = {
  "club-jersey": {
    title: "Club Jerseys",
    description: "Home, away and third kits from your favourite clubs",
  },
  "country-jersey": {
    title: "Country Jerseys",
    description: "National team kits for every tournament",
  },
  retro: {
    title: "Retro Jerseys",
    description: "Classic kits from football's golden eras",
  },
  jacket: {
    title: "Jackets",
    description: "Track tops, windbreakers and jackets",
  },
    "kids-set": {
    title: "Kids Sets",
    description: "Jersey and shorts sets for kids",
  },
  combo: {
    title: "Combo Offers",
    description: "Buy 2 or 3 jerseys together at a special price",
  },
};

// Fallback for slugs not in CATEGORY_INFO: "t-shirts" → "T Shirts"
function formatCategoryName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getCategoryInfo(slug: string) {
  return (
    CATEGORY_INFO[slug] ?? {
      title: formatCategoryName(slug),
      description: `Explore our latest ${formatCategoryName(slug).toLowerCase()}`,
    }
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = getCategoryInfo(slug);
    return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, url: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { title, description } = getCategoryInfo(slug);

  let products: Product[] = [];

  try {
    products = await getProductsByCategory(slug);
  } catch (err) {
    console.error(`[CategoryPage] Failed to fetch "${slug}":`, err);
  }

  return (
    <div className="min-h-screen flex flex-col px-6">
      {/* ── Header ── */}
      <div className="bg-linear-to-b from-secondary/50 to-background border-b">
        <div className="container py-2 md:py-2">
          <h1 className="font-display text-2xl md:text-5xl font-extrabold mb-3">
            {title}
          </h1>
          <p className="text-muted-foreground text-sm md:text-xl">{description}</p>
        </div>
      </div>

      {/* ── Filters + Product Grid ── */}
      <div className="container py-2 flex-1">
        {products.length > 0 ? (
          <Suspense fallback={null}>
            <CategoryProducts products={products} />
          </Suspense>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg font-medium">
              No products in this category yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}