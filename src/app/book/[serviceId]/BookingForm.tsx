"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Service, AddOn } from "@/generated/prisma/client";
import { formatDateLabel, formatDateShort } from "@/lib/dates";
import { formatSek } from "@/lib/format";
import type { Locale } from "@/i18n/locale";
import type { Dictionary } from "@/i18n/dictionaries";
import { interpolate } from "@/i18n/interpolate";

type SlotDto = { id: string; date: string; time: string; period: string; isBooked: boolean };
type DateAvailability = { date: string; slots: SlotDto[]; hasAvailability: boolean };

export function BookingForm({
  service,
  addOns,
  depositPercent,
  locale,
  dict,
}: {
  service: Service;
  addOns: AddOn[];
  depositPercent: number;
  locale: Locale;
  dict: Dictionary;
}) {
  const router = useRouter();
  const t = dict.book;

  const periodLabel: Record<string, string> = {
    morning: t.periodMorning,
    afternoon: t.periodAfternoon,
    evening: t.periodEvening,
  };

  const [dates, setDates] = useState<DateAvailability[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [instagram, setInstagram] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/availability?days=14")
      .then((res) => res.json())
      .then((data: { dates: DateAvailability[] }) => {
        if (cancelled) return;
        setDates(data.dates);
        const firstOpen = data.dates.find((d) => d.hasAvailability);
        if (firstOpen) setSelectedDate(firstOpen.date);
      })
      .catch(() => !cancelled && setLoadError(t.errorLoadAvailability));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDate = dates?.find((d) => d.date === selectedDate) ?? null;

  const slotsByPeriod = useMemo(() => {
    if (!activeDate) return {} as Record<string, SlotDto[]>;
    return activeDate.slots.reduce<Record<string, SlotDto[]>>((acc, slot) => {
      (acc[slot.period] ??= []).push(slot);
      return acc;
    }, {});
  }, [activeDate]);

  const addOnTotal = addOns
    .filter((a) => selectedAddOnIds.includes(a.id))
    .reduce((sum, a) => sum + a.priceSek, 0);
  const total = service.priceSek + addOnTotal;
  const deposit = Math.round((total * depositPercent) / 100);

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function selectDate(date: string) {
    setSelectedDate(date);
    setSelectedSlotId(null);
  }

  async function handleSubmit() {
    setSubmitError(null);

    if (!selectedSlotId) {
      setSubmitError(t.errorNoSlot);
      return;
    }
    if (clientName.trim().length < 2) {
      setSubmitError(t.errorNoName);
      return;
    }
    if (clientPhone.trim().length < 6) {
      setSubmitError(t.errorNoPhone);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setSubmitError(t.errorNoEmail);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          slotId: selectedSlotId,
          addOnIds: selectedAddOnIds,
          clientName,
          clientPhone,
          clientEmail,
          instagram,
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(res.status === 409 ? data.error : t.errorGeneric);
        if (res.status === 409) {
          // Slot was taken between selection and submit — refresh availability.
          setSelectedSlotId(null);
          const refreshed = await fetch("/api/availability?days=14").then((r) => r.json());
          setDates(refreshed.dates);
        }
        return;
      }

      router.push(`/confirmation/${data.booking.id}`);
    } catch {
      setSubmitError(t.errorNetwork);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col w-full px-margin-mobile pb-32 gap-6 max-w-3xl mx-auto">
      {/* Service summary */}
      <section className="bg-surface-container rounded-xl p-4 shadow-xl flex flex-col gap-3 relative overflow-hidden mt-6">
        <div className="absolute -right-8 -top-8 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3 min-w-0">
            <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-surface-container-high flex items-center justify-center text-primary">
              {service.imageUrl ? (
                <Image
                  src={service.imageUrl}
                  alt={service.name}
                  fill
                  sizes="64px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="material-symbols-outlined text-[28px]">content_cut</span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-style-label-sm text-primary uppercase">
                {t.selectedTreatment}
              </span>
              <h2 className="text-style-headline-sm text-on-surface truncate">{service.name}</h2>
              <p className="text-style-body-sm text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                <span className="material-symbols-outlined text-[16px] text-primary">
                  schedule
                </span>
                {service.durationLabel}
              </p>
            </div>
          </div>
          <span className="text-style-title-md text-primary shrink-0">
            {formatSek(service.priceSek)}
          </span>
        </div>
      </section>

      {/* Date */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-style-label-sm font-bold">
            1
          </span>
          <h3 className="text-style-title-md text-on-surface">{t.stepSelectDate}</h3>
        </div>

        {loadError && <p className="text-style-body-sm text-error">{loadError}</p>}

        {!dates ? (
          <p className="text-style-body-sm text-on-surface-variant">{t.loadingAvailability}</p>
        ) : (
          <>
            <div
              className="grid grid-cols-4 sm:grid-cols-7 gap-2"
              role="listbox"
              aria-label={t.chooseDateAriaLabel}
            >
              {dates.map((d) => {
                const { weekday, day } = formatDateShort(d.date, locale);
                const isSelected = d.date === selectedDate;
                const disabled = !d.hasAvailability;
                return (
                  <button
                    key={d.date}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectDate(d.date)}
                    className={`flex flex-col items-center justify-center py-3 px-1 rounded-xl transition-all active:scale-95 ${
                      disabled
                        ? "bg-surface-container-lowest text-on-surface-variant opacity-30 cursor-not-allowed"
                        : isSelected
                          ? "bg-primary text-on-primary shadow-[0_4px_16px_rgba(242,202,80,0.35)] font-semibold"
                          : "bg-surface-container-high text-on-surface"
                    }`}
                  >
                    <span className="text-style-label-sm opacity-70 uppercase">{weekday}</span>
                    <span
                      className={`text-style-title-md mt-0.5 ${disabled ? "line-through" : ""}`}
                    >
                      {day}
                    </span>
                    {disabled && (
                      <span className="text-[9px] uppercase tracking-tighter mt-1">
                        {t.fullBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {selectedDate && (
              <p className="text-style-body-sm text-on-surface-variant flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[15px] text-primary">
                  event_available
                </span>
                <span>
                  {t.selectedDatePrefix}{" "}
                  <strong className="text-on-surface font-medium">
                    {formatDateLabel(selectedDate, locale)}
                  </strong>
                </span>
              </p>
            )}
          </>
        )}
      </section>

      {/* Time */}
      {activeDate && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-style-label-sm font-bold">
              2
            </span>
            <h3 className="text-style-title-md text-on-surface">{t.stepAvailableSlots}</h3>
          </div>

          {activeDate.slots.length === 0 ? (
            <p className="text-style-body-sm text-on-surface-variant">{t.noSlotsConfigured}</p>
          ) : (
            Object.entries(slotsByPeriod).map(([period, slots]) => (
              <div key={period} className="flex flex-col gap-2">
                <span className="text-style-label-sm text-on-surface-variant uppercase">
                  {periodLabel[period] ?? period}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => {
                    const isSelected = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`py-3 px-2 rounded-lg text-center text-style-title-sm transition-all active:scale-95 ${
                          slot.isBooked
                            ? "bg-surface-container-lowest text-on-surface-variant opacity-35 line-through cursor-not-allowed"
                            : isSelected
                              ? "bg-primary text-on-primary font-bold shadow-md"
                              : "bg-surface-container-high text-on-surface"
                        }`}
                      >
                        {slot.time}
                        <span className="block text-[10px] opacity-80">
                          {slot.isBooked ? t.slotBooked : isSelected ? t.slotSelected : t.slotAvailable}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Add-ons */}
      {addOns.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-style-label-sm font-bold">
              3
            </span>
            <h3 className="text-style-title-md text-on-surface">{t.stepAddOns}</h3>
          </div>
          <div className="flex flex-col gap-2.5">
            {addOns.map((addOn) => (
              <label
                key={addOn.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-high cursor-pointer transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={selectedAddOnIds.includes(addOn.id)}
                    onChange={() => toggleAddOn(addOn.id)}
                    className="w-5 h-5 rounded accent-primary bg-surface cursor-pointer"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-style-title-sm text-on-surface">{addOn.name}</span>
                    <span className="text-style-body-sm text-on-surface-variant truncate">
                      {addOn.description}
                    </span>
                  </div>
                </div>
                <span className="text-style-label-md text-primary shrink-0 ml-2">
                  +{formatSek(addOn.priceSek)}
                </span>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-style-label-sm font-bold">
            4
          </span>
          <h3 className="text-style-title-md text-on-surface">{t.stepClientDetails}</h3>
        </div>
        <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3.5 shadow-lg">
          <Field label={t.fieldFullName} htmlFor="client-name">
            <input
              id="client-name"
              type="text"
              placeholder={t.fieldFullNamePlaceholder}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </Field>
          <Field label={t.fieldPhone} htmlFor="client-phone">
            <input
              id="client-phone"
              type="tel"
              placeholder="+46 70 123 45 67"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </Field>
          <Field label={t.fieldEmail} htmlFor="client-email">
            <input
              id="client-email"
              type="email"
              required
              placeholder="you@example.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </Field>
          <Field label={t.fieldInstagram} htmlFor="client-ig">
            <input
              id="client-ig"
              type="text"
              placeholder="yourhandle"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </Field>
          <Field label={t.fieldNotes} htmlFor="notes">
            <textarea
              id="notes"
              rows={2}
              placeholder={t.fieldNotesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-sm p-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors resize-none"
            />
          </Field>
        </div>
      </section>

      <section className="bg-surface-container-low p-3.5 rounded-xl flex items-start gap-3">
        <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
          info
        </span>
        <p className="text-style-body-sm text-on-surface-variant">
          {interpolate(t.depositNotice, { percent: depositPercent, deposit: formatSek(deposit) })}
        </p>
      </section>

      {submitError && (
        <p className="text-style-body-sm text-error bg-error-container/20 border border-error/30 rounded-lg p-3">
          {submitError}
        </p>
      )}

      {/* Sticky bottom bar */}
      <aside className="fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/95 backdrop-blur-xl px-margin-mobile py-3.5 pb-safe shadow-[0_-8px_32px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
          <div className="flex flex-col">
            <span className="text-style-label-sm text-on-surface-variant uppercase">
              {t.estimatedTotal}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-style-headline-sm text-primary font-bold">
                {total.toLocaleString("sv-SE")}
              </span>
              <span className="text-style-label-sm text-on-surface font-semibold">SEK</span>
            </div>
            <span className="text-[10px] text-on-surface-variant">
              {selectedDate ? formatDateLabel(selectedDate, locale) : t.pickADate} •{" "}
              {activeDate?.slots.find((s) => s.id === selectedSlotId)?.time ?? "--:--"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !selectedSlotId}
            className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-label-md uppercase font-bold shadow-[0_4px_24px_rgba(242,202,80,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
          >
            <span>{submitting ? t.reserving : t.confirmReserve}</span>
            {!submitting && (
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-style-label-sm text-on-surface-variant uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}
