export const SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"] as const;
export type Size = (typeof SIZES)[number];

export type Sleeve = "half" | "full";

// "preorder" = not in stock yet, but customers can order it
export type Availability = "in-stock" | "preorder";

export interface AddOnConfig {
  enabled?: boolean;
  price?: number; // per jersey, defaults to 200 if missing
}

export interface ProductAddOns {
  uclPatch?: AddOnConfig;
  customPrint?: AddOnConfig; // name + number printing
}

// The same jersey in the other sleeve (added by the server on the product page)
export interface SiblingProduct {
  _id: string;
  name: string;
  slug?: string;
  sleeve: Sleeve;
  discountedPrice: number;
  availability?: Availability;
  stock?: number;
}

export interface ComboItem {
  productId: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface Product {
  _id: string;
  name: string; // "Barcelona Home 26/27"
  category: string; // "club-jersey"
  subcategory?: string; // team: "barcelona"
  sleeve?: Sleeve;
  season?: string; // "26/27"
  sizes?: Size[];
  addOns?: ProductAddOns;
  images: string[];
  originalPrice: number; // regular price
  discountedPrice: number; // selling price
  discountPercentage?: number;
  stock?: number;
  description?: string;
  isFeatured?: boolean;
  slug?: string; // clean URL: "real-madrid-26-27-home-full-sleeve"
  availability?: Availability;
  preorderNote?: string; // "Delivery 20-25 Nov"
  sibling?: SiblingProduct | null; // half ↔ full sleeve link
  isCombo?: boolean; // several jerseys sold together at one price
  comboItems?: ComboItem[]; // the jerseys inside a combo
  createdAt?: string;
  updatedAt?: string;
}

// For adding a product (no _id / computed fields yet)
export type NewProduct = Omit<
  Product,
  "_id" | "discountPercentage" | "createdAt" | "updatedAt"
>;