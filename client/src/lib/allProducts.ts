import { getProducts } from "@/services/api";
import type { Product } from "@/types/product";

// Every product, page by page (the API returns at most 100 per request).
// Used by the sitemap and the price-list page.
export async function getAllProducts(): Promise<Product[]> {
  const all: Product[] = [];
  let page = 1;
  let totalPages = 1;

  try {
    do {
      const res = await getProducts(page, 100);
      all.push(...(res.data ?? []));
      totalPages = res.totalPages || 1;
      page += 1;
    } while (page <= totalPages && page <= 20);
  } catch (err) {
    console.error("getAllProducts failed:", err);
  }

  return all;
}