import { ArrowDownLeft, ArrowUpRight, Loader2, Pencil, Trash2 } from "lucide-react";
import { money } from "../orders/lib";
import Segmented from "./Segmented";
import { LABEL, dayLabel, type Entry, type Partner } from "./lib";

export default function EntryList({
  groups,
  filter,
  onFilterChange,
  loading,
  editingId,
  deletingId,
  onEdit,
  onRemove,
}: {
  groups: [string, Entry[]][];
  filter: Partner | "all";
  onFilterChange: (v: Partner | "all") => void;
  loading: boolean;
  editingId: string | null;
  deletingId: string | null;
  onEdit: (e: Entry) => void;
  onRemove: (e: Entry) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">History</h2>
        <div className="w-full sm:w-64">
          <Segmented
            label="Filter by partner"
            value={filter}
            onChange={onFilterChange}
            options={[
              { value: "all", label: "All" },
              { value: "imtiaz", label: "Imtiaz" },
              { value: "zihad", label: "Zihad" },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 py-12 text-center text-muted-foreground">
          No entries yet. Add the first one.
        </div>
      ) : (
        groups.map(([key, list]) => (
          <section key={key} className="space-y-2">
            <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {dayLabel(key)}
            </h3>
            <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
              {list.map((e) => {
                const paid = e.type === "paid";
                return (
                  <li
                    key={e._id}
                    className={`flex items-center gap-3 p-3 md:px-4 ${
                      editingId === e._id ? "bg-primary/5" : ""
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        paid
                          ? "bg-green-600/10 text-green-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {paid ? (
                        <ArrowUpRight className="h-5 w-5" />
                      ) : (
                        <ArrowDownLeft className="h-5 w-5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {LABEL[e.partner]}{" "}
                        <span className="font-normal text-muted-foreground">
                          {paid ? "paid" : "received"}
                        </span>
                      </p>
                      {e.note && (
                        <p className="truncate text-sm text-muted-foreground">
                          {e.note}
                        </p>
                      )}
                    </div>

                    <p
                      className={`shrink-0 text-base font-bold ${
                        paid ? "text-green-600" : "text-amber-600"
                      }`}
                    >
                      {paid ? "+" : "−"}
                      {money(e.amount)}
                    </p>

                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(e)}
                        aria-label="Edit entry"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(e)}
                        disabled={deletingId === e._id}
                        aria-label="Delete entry"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50"
                      >
                        {deletingId === e._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}