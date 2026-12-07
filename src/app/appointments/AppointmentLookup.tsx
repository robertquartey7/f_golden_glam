"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDateLabel } from "@/lib/dates";
import { formatSek } from "@/lib/format";
import type { Locale } from "@/i18n/locale";
import type { Dictionary } from "@/i18n/dictionaries";
import { interpolate } from "@/i18n/interpolate";

type BookingResult = {
  id: string;
  reference: string;
  status: string;
  totalSek: number;
  depositSek: number;
  depositPaid: boolean;
  service: { name: string; durationLabel: string };
  slot: { date: string; time: string };
};

export function AppointmentLookup({
  initialReference,
  dict,
  locale,
}: {
  initialReference?: string;
  dict: Dictionary;
  locale: Locale;
}) {
  const t = dict.appointments;
  const [reference, setReference] = useState(initialReference ?? "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBooking(null);

    if (!reference.trim() || !phone.trim()) {
      setError(t.errorBothRequired);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({ reference: reference.trim(), phone: phone.trim() });
      const res = await fetch(`/api/bookings/lookup?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setError(t.errorNoMatch);
        return;
      }
      setBooking(data.booking);
    } catch {
      setError(t.errorNetwork);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="bg-surface-container rounded-xl p-4 flex flex-col gap-3.5 shadow-lg">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lookup-reference" className="text-style-label-sm text-on-surface-variant uppercase">
            {t.labelReference}
          </label>
          <input
            id="lookup-reference"
            type="text"
            placeholder="GG-8942"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors uppercase"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lookup-phone" className="text-style-label-sm text-on-surface-variant uppercase">
            {t.labelPhone}
          </label>
          <input
            id="lookup-phone"
            type="tel"
            placeholder="+46 70 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
          />
        </div>
        {error && <p className="text-style-body-sm text-error">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-label-md uppercase rounded-full shadow-lg font-semibold disabled:opacity-60"
        >
          {loading ? t.searching : t.findMyBooking}
        </button>
      </form>

      {booking && (
        <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-style-title-md text-primary font-bold">{booking.reference}</span>
            <span className="text-style-label-sm bg-primary/10 text-primary px-2.5 py-1 rounded-full uppercase">
              {dict.bookingStatus[booking.status as keyof typeof dict.bookingStatus] ?? booking.status}
            </span>
          </div>
          <p className="text-style-body-md text-on-surface">{booking.service.name}</p>
          <p className="text-style-body-sm text-on-surface-variant">
            {formatDateLabel(booking.slot.date, locale)} • {booking.slot.time} ({booking.service.durationLabel})
          </p>
          <div className="flex items-center justify-between text-style-body-sm text-on-surface-variant pt-1 border-t border-outline-variant/40">
            <span>{t.totalLabel} {formatSek(booking.totalSek)}</span>
            <span>
              {booking.depositPaid
                ? t.depositPaidLabel
                : interpolate(t.depositDueLabel, { amount: formatSek(booking.depositSek) })}
            </span>
          </div>
          <Link
            href={`/confirmation/${booking.id}`}
            className="mt-1 text-style-label-md text-primary uppercase text-center py-2.5 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors"
          >
            {t.viewFullDetails}
          </Link>
        </div>
      )}
    </div>
  );
}
