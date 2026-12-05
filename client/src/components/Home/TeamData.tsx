import { getProducts } from "@/services/api";
import type { Product } from "@/types/product";
import TeamProvider, { type Team } from "./TeamProvider";

// "man-city" → "Man City"
const formatSlug = (slug: string) =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

// Loads the products once and shares them with <TeamPicker /> and
// <TeamResults />, which can sit in different places on the page.
export default async function TeamData({
  children,
}: {
  children: React.ReactNode;
}) {
  let products: Product[] = [];

  try {
    products = (await getProducts(1, 100)).data ?? [];
  } catch (err) {
    console.error("TeamData fetch failed:", err);
  }

  // Teams come from the products' `subcategory` (the "Team / Country" field)
  const withTeam = products.filter((p) => p.subcategory);
  const counts = new Map<string, number>();
  for (const p of withTeam) {
    counts.set(p.subcategory!, (counts.get(p.subcategory!) ?? 0) + 1);
  }

  const teams: Team[] = [...counts.entries()]
    .map(([slug, count]) => ({ slug, name: formatSlug(slug), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return (
    <TeamProvider teams={teams} products={withTeam}>
      {children}
    </TeamProvider>
  );
}