"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { api, money } from "../orders/lib";
import CourierBalanceCard from "./CourierBalanceCard";
import PartnerCard from "./PartnerCard";
import SettleBanner from "./SettleBanner";
import EntryList from "./EntryList";
import EntryModal from "./EntryModal";
import {
  EMPTY_SUMMARY,
  LABEL,
  PARTNERS,
  dayKey,
  emptyForm,
  type Entry,
  type Form,
  type Partner,
  type Summary,
} from "./lib";

export default function AccountsPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [summary, setSummary] = useState<Summary>(EMPTY_SUMMARY);
  const [filter, setFilter] = useState<Partner | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Form>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const flash = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 2500);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await api<{ summary: Summary; entries: Entry[] }>(
        "/accounts",
      );
      setEntries(res.entries);
      setSummary(res.summary);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // one partner is owed, the other owes: this payment settles it
  const settle = useMemo(() => {
    const a = summary.imtiaz.balance;
    const b = summary.zihad.balance;
    if (a > 0 && b < 0)
      return {
        from: "zihad" as Partner,
        to: "imtiaz" as Partner,
        amount: Math.min(a, -b),
      };
    if (b > 0 && a < 0)
      return {
        from: "imtiaz" as Partner,
        to: "zihad" as Partner,
        amount: Math.min(b, -a),
      };
    return null;
  }, [summary]);

  // entries of the chosen partner, grouped by day (newest first)
  const groups = useMemo(() => {
    const list =
      filter === "all" ? entries : entries.filter((e) => e.partner === filter);
    const map = new Map<string, Entry[]>();
    for (const e of list) {
      const k = dayKey(e.date);
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return [...map.entries()];
  }, [entries, filter]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // fresh form; keeps the last partner and type, handy for several entries in a row
  const resetForm = () => {
    setForm((f) => ({ ...emptyForm(), partner: f.partner, type: f.type }));
    setEditingId(null);
    setFormError("");
  };

  const openNew = () => {
    resetForm();
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setFormError("");
  }, [saving]);

  // Esc closes the modal
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, closeModal]);

  const startEdit = (e: Entry) => {
    setEditingId(e._id);
    setForm({
      partner: e.partner,
      type: e.type,
      amount: String(e.amount),
      date: dayKey(e.date),
      note: e.note ?? "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (saving) return;

    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount < 1) {
      return setFormError("Enter a whole amount of ৳1 or more");
    }
    if (!form.date) return setFormError("Select a date");

    setSaving(true);
    setFormError("");
    try {
      const body = JSON.stringify({
        partner: form.partner,
        type: form.type,
        amount,
        note: form.note.trim(),
        // noon local time, so the day never shifts with the time zone
        date: new Date(`${form.date}T12:00:00`).toISOString(),
      });

      if (editingId) {
        await api(`/accounts/${editingId}`, { method: "PATCH", body });
        flash("Entry updated");
      } else {
        await api("/accounts", { method: "POST", body });
        flash("Entry saved");
      }
      resetForm();
      setModalOpen(false);
      await load();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (e: Entry) => {
    if (
      !window.confirm(
        `Delete this entry? ${LABEL[e.partner]} · ${e.type === "paid" ? "Paid" : "Received"} ${money(e.amount)}`,
      )
    ) {
      return;
    }
    setDeletingId(e._id);
    try {
      await api(`/accounts/${e._id}`, { method: "DELETE" });
      if (editingId === e._id) closeModal();
      flash("Entry deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Accounts</h1>
          <p className="text-muted-foreground">
            Partner balance between Imtiaz and Zihad
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add entry
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <CourierBalanceCard />

      {/* Balances */}
      <div className="grid gap-4 sm:grid-cols-2">
        {PARTNERS.map((p) => (
          <PartnerCard key={p} partner={p} s={summary[p]} />
        ))}
      </div>

      {settle && <SettleBanner settle={settle} />}

      <EntryList
        groups={groups}
        filter={filter}
        onFilterChange={setFilter}
        loading={loading}
        editingId={editingId}
        deletingId={deletingId}
        onEdit={startEdit}
        onRemove={remove}
      />

      {modalOpen && (
        <EntryModal
          form={form}
          set={set}
          editingId={editingId}
          saving={saving}
          formError={formError}
          onSubmit={submit}
          onClose={closeModal}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-60 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}