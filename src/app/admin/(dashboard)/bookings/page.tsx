"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDateLabel } from "@/lib/dates";
import { formatSek } from "@/lib/format";

type BookingRow = {
  id: string;
  reference: string;
  status: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  totalSek: number;
  depositSek: number;
  depositPaid: boolean;
  receivedDepositSek: number | null;
  service: { name: string };
  slot: { date: string; time: string };
  addOns: { name: string }[];
};

const FILTERS = ["pending", "confirmed", "completed", "cancelled"];
const FILTER_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Approved",
  completed: "Completed",
  cancelled: "Cancelled",
};

function statusLabel(status: string) {
  if (status === "pending_deposit" || status === "pending_approval") return "Pending";
  if (status === "confirmed") return "Approved";
  return status === "completed" ? "Completed" : "Cancelled";
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[] | null>(null);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [depositDrafts, setDepositDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const url = `/api/admin/bookings?status=${filter}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setError(null);
        setBookings(data.bookings ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load bookings.");
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  async function updateBooking(
    id: string,
    patch: { status?: string; receivedDepositSek?: number },
  ) {
    const target = bookings?.find((booking) => booking.id === id);
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Update failed");
        return;
      }
      setError(null);
      if (patch.status === "confirmed") {
        setNotice(`Appointment ${target?.reference ?? ""} approved. Client confirmation email is being sent.`);
      } else if (patch.status === "completed") {
        setNotice(`Appointment ${target?.reference ?? ""} marked completed.`);
      } else if (patch.status?.startsWith("pending_")) {
        setNotice(`Appointment ${target?.reference ?? ""} saved as pending.`);
      } else if (patch.status === "cancelled") {
        setNotice(`Appointment ${target?.reference ?? ""} cancelled.`);
      }
      setBookings((prev) => {
        if (!prev) return null;
        const current = prev.find((b) => b.id === id);
        if (!current) return prev;
        const updated: BookingRow = { ...current, ...data.booking };
        const stillMatches = (filter === "pending" && ["pending_deposit", "pending_approval"].includes(updated.status))
          || (filter === "confirmed" && updated.status === "confirmed")
          || updated.status === filter;
        return stillMatches
          ? prev.map((b) => (b.id === id ? updated : b))
          : prev.filter((b) => b.id !== id);
      });
      if (patch.receivedDepositSek !== undefined) {
        setDepositDrafts((prev) => ({ ...prev, [id]: String(data.booking.receivedDepositSek ?? 0) }));
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setBusyId(null);
    }
  }

  function pending(b: BookingRow) {
    const draft = depositDrafts[b.id];
    const received = draft === undefined || draft === "" ? b.receivedDepositSek : Number(draft);
    const nextPendingStatus = received !== null && received >= b.depositSek
      ? "pending_approval"
      : "pending_deposit";
    updateBooking(b.id, {
      status: nextPendingStatus,
      ...(draft !== undefined && draft !== "" ? { receivedDepositSek: Number(draft) } : {}),
    });
  }

  function approve(b: BookingRow) {
    const draft = depositDrafts[b.id];
    updateBooking(b.id, {
      status: "confirmed",
      ...(draft !== undefined && draft !== "" ? { receivedDepositSek: Number(draft) } : {}),
    });
  }

  const visibleBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (bookings ?? []).filter((b) =>
      !term || [b.reference, b.clientName, b.clientPhone, b.clientEmail ?? ""]
        .some((value) => value.toLowerCase().includes(term)),
    );
  }, [bookings, search]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-style-headline-md text-on-surface">Bookings</h1>
        <p className="text-style-body-sm text-on-surface-variant">
          Find an appointment, record the deposit received, then choose Pending, Approve, or Completed.
        </p>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search name, reference, phone, or email"
        aria-label="Search appointments"
        className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg"
      />

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 px-3.5 py-2 rounded-full text-style-label-sm uppercase transition-colors ${
              filter === f
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            {FILTER_LABEL[f]}
          </button>
        ))}
      </div>

      {notice && (
        <div role="status" aria-live="polite" className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-style-body-sm text-on-surface">
          {notice}
        </div>
      )}

      {error && <p className="text-style-body-sm text-error">{error}</p>}

      {!bookings ? (
        <p className="text-style-body-sm text-on-surface-variant">Loading…</p>
      ) : visibleBookings.length === 0 ? (
        <p className="text-style-body-sm text-on-surface-variant">No bookings in this view.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {visibleBookings.map((b) => {
            const draft = depositDrafts[b.id];
            const amount = draft === undefined || draft === "" ? b.receivedDepositSek : Number(draft);
            const depositCovered = amount !== null && Number.isInteger(amount) && amount >= b.depositSek;
            const closed = b.status === "cancelled" || b.status === "completed";

            return (
              <article key={b.id} className="bg-surface-container rounded-xl p-4 shadow-lg flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-style-title-sm text-on-surface">
                        {b.reference} — {b.clientName}
                      </h2>
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-style-label-sm uppercase text-primary">
                        {statusLabel(b.status)}
                      </span>
                    </div>
                    <p className="text-style-body-sm text-on-surface-variant">
                      {b.service.name}{b.addOns.length > 0 && ` + ${b.addOns.map((a) => a.name).join(", ")}`}
                    </p>
                    <p className="text-style-body-sm text-on-surface-variant">
                      {formatDateLabel(b.slot.date)} • {b.slot.time}
                    </p>
                    <p className="text-style-body-sm text-on-surface-variant">
                      {b.clientPhone}{b.clientEmail ? ` • ${b.clientEmail}` : ""}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-style-title-sm text-primary">{formatSek(b.totalSek)}</p>
                    <p className="text-style-body-sm text-on-surface-variant">
                      Expected deposit: {formatSek(b.depositSek)}
                    </p>
                    <p className="text-style-body-sm text-on-surface-variant">
                      Recorded: {formatSek(b.receivedDepositSek ?? 0)}
                    </p>
                  </div>
                </div>

                <section className="flex flex-col gap-3 border-t border-outline-variant/30 pt-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <label htmlFor={`deposit-amount-${b.id}`} className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant">
                      Deposit received (SEK)
                      <input
                        id={`deposit-amount-${b.id}`}
                        type="number"
                        min={0}
                        step={1}
                        value={draft ?? String(b.receivedDepositSek ?? "")}
                        disabled={busyId === b.id}
                        onChange={(e) => setDepositDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        className="w-40 bg-surface-container-low text-on-surface px-3 py-2 rounded-lg"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={busyId === b.id || closed}
                      onClick={() => pending(b)}
                      className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface text-style-label-sm uppercase disabled:opacity-50"
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      disabled={busyId === b.id || closed || !depositCovered}
                      onClick={() => approve(b)}
                      className="px-4 py-2 rounded-lg bg-primary text-on-primary text-style-label-sm uppercase disabled:opacity-50"
                    >
                      {busyId === b.id ? "Saving…" : "Approve"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === b.id || b.status !== "confirmed"}
                      onClick={() => updateBooking(b.id, { status: "completed" })}
                      className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface text-style-label-sm uppercase disabled:opacity-50"
                    >
                      Completed
                    </button>
                    {b.status !== "cancelled" && b.status !== "completed" && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => updateBooking(b.id, { status: "cancelled" })}
                        className="px-3 py-2 rounded-lg text-error text-style-label-sm uppercase disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  {!depositCovered && b.status !== "confirmed" && (
                    <p className="text-style-body-sm text-on-surface-variant">
                      Record the expected deposit before approval ({formatSek(b.depositSek)} required).
                    </p>
                  )}
                </section>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
