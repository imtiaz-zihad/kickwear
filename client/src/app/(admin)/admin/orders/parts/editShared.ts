// orders in these statuses can still be edited / merged
export const EDITABLE = ["Pending", "Confirmed", "Collecting"];

export const SIZE_OPTIONS = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

// extra = the 3XL/4XL surcharge already inside `price`
export type Draft = {
  size: string;
  quantity: string;
  price: string;
  extra: number;
  removed: boolean;
};

export const inputCls =
  "h-9 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-primary";