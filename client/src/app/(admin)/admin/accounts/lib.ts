export type Partner = "imtiaz" | "zihad";
export type EntryType = "paid" | "received";

export type Entry = {
  _id: string;
  partner: Partner;
  type: EntryType;
  amount: number;
  note: string;
  date: string;
};

export type PartnerSummary = {
  paid: number;
  received: number;
  balance: number;
  count: number;
};
export type Summary = Record<Partner, PartnerSummary>;

export const LABEL: Record<Partner, string> = { imtiaz: "Imtiaz", zihad: "Zihad" };
export const PARTNERS: Partner[] = ["imtiaz", "zihad"];

export const EMPTY_SUMMARY: Summary = {
  imtiaz: { paid: 0, received: 0, balance: 0, count: 0 },
  zihad: { paid: 0, received: 0, balance: 0, count: 0 },
};

// yyyy-mm-dd in the browser's local time (for <input type="date">)
export const toInputDate = (d: Date) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
};
export const today = () => toInputDate(new Date());

export const dayKey = (iso: string) => toInputDate(new Date(iso));

export const dayLabel = (key: string) => {
  const now = new Date();
  if (key === toInputDate(now)) return "Today";
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  if (key === toInputDate(y)) return "Yesterday";
  return new Date(`${key}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export type Form = {
  partner: Partner;
  type: EntryType;
  amount: string;
  date: string;
  note: string;
};

export const emptyForm = (): Form => ({
  partner: "imtiaz",
  type: "paid",
  amount: "",
  date: today(),
  note: "",
});

export const fieldCls =
  "h-11 w-full rounded-xl border border-border bg-background px-3 text-base outline-none focus:ring-2 focus:ring-primary md:text-sm";