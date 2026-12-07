"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDateLabel } from "@/lib/dates";

type SlotRow = {
  id: string;
  date: string;
  time: string;
  period: string;
  isBooked: boolean;
  booking: { reference: string; clientName: string; status: string } | null;
};

const COMMON_TIMES = ["09:30", "11:00", "13:30", "15:30", "18:00"];

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function AdminAvailabilityPage() {
  const [slots, setSlots] = useState<SlotRow[] | null>(null);
  const [newDate, setNewDate] = useState(todayIso());
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [customTime, setCustomTime] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/slots?from=${todayIso()}`);
    const data = await res.json();
    setSlots(data.slots);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/slots?from=${todayIso()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setSlots(data.slots);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggleTime(time: string) {
    setSelectedTimes((prev) => (prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time]));
  }

  async function addSlots() {
    setError(null);
    const times = customTime ? [...selectedTimes, customTime] : selectedTimes;
    if (times.length === 0) {
      setError("Pick at least one time.");
      return;
    }
    const res = await fetch("/api/admin/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: newDate, times }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not add slots");
      return;
    }
    setSelectedTimes([]);
    setCustomTime("");
    load();
  }

  async function removeSlot(slot: SlotRow) {
    if (slot.isBooked) return;
    const res = await fetch(`/api/admin/slots/${slot.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    load();
  }

  const grouped = (slots ?? []).reduce<Record<string, SlotRow[]>>((acc, s) => {
    (acc[s.date] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-style-headline-md text-on-surface">Availability</h1>
        <p className="text-style-body-sm text-on-surface-variant">
          Open up time slots for clients to book. Slots with a booking can&apos;t be removed —
          cancel the booking first.
        </p>
      </div>

      <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
        <h2 className="text-style-title-sm text-on-surface">Add Slots</h2>
        <label className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant uppercase max-w-xs">
          Date
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="bg-surface-container-low text-on-surface text-style-body-md normal-case px-3 py-2 rounded-lg"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {COMMON_TIMES.map((time) => (
            <button
              key={time}
              onClick={() => toggleTime(time)}
              className={`px-3 py-1.5 rounded-full text-style-label-sm ${
                selectedTimes.includes(time)
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-high text-on-surface-variant"
              }`}
            >
              {time}
            </button>
          ))}
          <input
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="bg-surface-container-low text-on-surface text-style-body-sm px-2.5 py-1.5 rounded-lg"
          />
        </div>
        {error && <p className="text-style-body-sm text-error">{error}</p>}
        <div>
          <button
            onClick={addSlots}
            className="px-4 py-2 rounded-full bg-primary text-on-primary text-style-label-sm uppercase"
          >
            Add Slots
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {!slots ? (
          <p className="text-style-body-sm text-on-surface-variant">Loading…</p>
        ) : Object.keys(grouped).length === 0 ? (
          <p className="text-style-body-sm text-on-surface-variant">
            No slots yet — add some above.
          </p>
        ) : (
          Object.entries(grouped).map(([date, daySlots]) => (
            <div key={date} className="bg-surface-container rounded-xl p-4">
              <h3 className="text-style-title-sm text-on-surface mb-2">{formatDateLabel(date)}</h3>
              <div className="flex flex-wrap gap-2">
                {daySlots.map((slot) => (
                  <div
                    key={slot.id}
                    className={`flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-style-label-sm ${
                      slot.isBooked
                        ? "bg-primary/10 text-primary"
                        : "bg-surface-container-high text-on-surface-variant"
                    }`}
                    title={slot.booking ? `${slot.booking.reference} — ${slot.booking.clientName}` : undefined}
                  >
                    {slot.time}
                    {slot.isBooked ? (
                      <span className="material-symbols-outlined text-[14px]">event_busy</span>
                    ) : (
                      <button
                        onClick={() => removeSlot(slot)}
                        className="w-5 h-5 rounded-full hover:bg-surface-container-highest flex items-center justify-center"
                        aria-label={`Remove ${slot.time} slot`}
                      >
                        <span className="material-symbols-outlined text-[14px]">close</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
