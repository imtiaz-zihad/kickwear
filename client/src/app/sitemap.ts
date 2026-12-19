import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/allProducts";
import { productPath } from "@/lib/productUrl";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600; // rebuild the sitemap at most once an hour

const CATEGORIES = ["club-jersey", "country-jersey", "retro", "jacket", "kids-set", "combo"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    ...CATEGORIES.map((slug) => ({
      url: absoluteUrl(`/category/${slug}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    {
      url: absoluteUrl("/jersey-price-bangladesh"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: absoluteUrl("/reviews"), lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: absoluteUrl("/return-policy"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/track-order"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const products = await getAllProducts();

  return [
    ...pages,
    ...products.map((p) => ({
      url: absoluteUrl(productPath(p)),
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}