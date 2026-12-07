import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBusinessSettings } from "@/lib/settings";
import { formatDateLabel } from "@/lib/dates";
import { formatSek } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { CopyButton } from "@/components/CopyButton";
import { getLocale } from "@/i18n/get-locale";
import { dictionaries } from "@/i18n/dictionaries";
import { interpolate } from "@/i18n/interpolate";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [booking, settings, locale] = await Promise.all([
    prisma.booking.findUnique({
      where: { id },
      include: { service: true, slot: true, addOns: true },
    }),
    getBusinessSettings(),
    getLocale(),
  ]);
  const dict = dictionaries[locale];
  const t = dict.confirmation;

  if (!booking) notFound();

  const receivedDeposit = booking.receivedDepositSek ?? (booking.depositPaid ? booking.depositSek : 0);
  const remainingBalance = Math.max(booking.totalSek - receivedDeposit, 0);

  return (
    <>
      <SiteHeader title="Golden Glam" subtitle={settings.studioLabel} locale={locale} />
      <main className="flex flex-col relative w-full pt-20 pb-28 bg-surface">
        <div className="flex flex-col w-full px-margin-mobile pb-8 space-y-6 max-w-lg mx-auto">
          {/* Status header */}
          <div className="flex flex-col items-center text-center pt-2 relative">
            <div className="relative flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-primary via-primary-container to-surface-container flex items-center justify-center p-0.5 shadow-xl">
                <div className="w-full h-full rounded-full bg-surface-container-lowest flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-primary text-[36px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {booking.status === "cancelled" ? "cancel" : "verified"}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-style-label-sm text-primary uppercase mb-1">
              {booking.status === "confirmed" ? t.statusConfirmed : t.statusHeld}
            </span>
            <h1 className="text-style-headline-lg-mobile text-on-surface tracking-tight">
              {t.crownAwaits}
            </h1>
            <p className="text-style-body-sm text-on-surface-variant mt-1 max-w-xs">
              {interpolate(t.introBefore, { studioLabel: settings.studioLabel })}{" "}
              {booking.status === "pending_deposit"
                ? t.introPending
                : booking.status === "pending_approval"
                  ? t.introAwaitingApproval
                  : t.introConfirmed}
            </p>
          </div>

          {/* Reference + core details */}
          <div className="bg-surface-container rounded-xl p-5 shadow-xl relative overflow-hidden space-y-5">
            <div className="absolute -right-12 -top-12 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <div>
                <span className="text-style-label-sm text-on-surface-variant uppercase block">
                  {t.bookingReferenceLabel}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-style-title-md text-primary font-bold tracking-wider">
                    {booking.reference}
                  </span>
                  <CopyButton value={booking.reference} title={t.copyCode} />
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-style-label-sm uppercase">
                {dict.bookingStatus[booking.status as keyof typeof dict.bookingStatus] ?? booking.status}
              </span>
            </div>

            <div className="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-[20px]">event_available</span>
                </div>
                <div>
                  <span className="text-style-title-sm text-on-surface block">
                    {formatDateLabel(booking.slot.date, locale)}
                  </span>
                  <span className="text-style-body-sm text-on-surface-variant">
                    {booking.slot.time} ({booking.service.durationLabel})
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-style-label-sm text-primary uppercase block">
                  {t.studioLabel}
                </span>
                <span className="text-style-body-sm text-on-surface truncate block">
                  {settings.studioLabel}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-surface-container-high flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[28px]">content_cut</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-style-title-sm text-on-surface truncate">
                    {booking.service.name}
                  </h3>
                  <p className="text-style-body-sm text-on-surface-variant mt-0.5">
                    {booking.service.description}
                  </p>
                  {booking.addOns.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {booking.addOns.map((a) => (
                        <span
                          key={a.id}
                          className="text-style-label-sm bg-surface-container-high px-2 py-0.5 rounded text-tertiary"
                        >
                          {a.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-3.5 space-y-2">
              <div className="flex justify-between items-center text-on-surface-variant text-style-body-sm">
                <span>{t.serviceTotalLabel}</span>
                <span className="text-on-surface font-medium">{formatSek(booking.totalSek)}</span>
              </div>
              <div className="flex justify-between items-center text-style-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1">
                  <span
                    className={`material-symbols-outlined text-[14px] ${
                      booking.depositPaid ? "text-primary" : "text-on-surface-variant"
                    }`}
                  >
                    {booking.depositPaid ? "check_circle" : "schedule"}
                  </span>
                  {booking.depositPaid ? t.depositReceivedLabel : t.depositDueLabel}
                </span>
                <span className="text-primary font-medium">
                  {formatSek(booking.depositPaid ? receivedDeposit : booking.depositSek)}
                </span>
              </div>
              <div className="pt-2 flex justify-between items-baseline">
                <div className="flex flex-col">
                  <span className="text-style-title-sm text-on-surface">
                    {t.remainingBalanceLabel}
                  </span>
                  <span className="text-style-label-sm text-on-surface-variant">
                    {t.dueAtStudio}
                  </span>
                </div>
                <span className="text-style-headline-sm text-primary font-bold">
                  {formatSek(remainingBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Offline deposit instructions */}
          {!booking.depositPaid && booking.status !== "cancelled" && (
            <div className="bg-surface-container rounded-xl p-5 space-y-3 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  info
                </span>
                <h2 className="text-style-title-md text-on-surface">{t.payDepositTitle}</h2>
              </div>
              <p className="text-style-body-sm text-on-surface-variant">
                {interpolate(t.payDepositBodyBefore, { amount: formatSek(booking.depositSek) })}{" "}
                <strong className="text-on-surface">{booking.reference}</strong>.{" "}
                {t.payDepositBodyAfter}
              </p>
              <div className="text-style-body-sm text-on-surface-variant bg-surface-container-low rounded-lg p-3 space-y-1">
                <p>{t.noPaymentLinksMsg}</p>
                {settings.contactPhone && <p>Phone: {settings.contactPhone}</p>}
                {settings.contactEmail && <p>Email: {settings.contactEmail}</p>}
                {settings.cashAppDetails && (
                  <p className="whitespace-pre-wrap break-words"><strong>Cash App:</strong> {settings.cashAppDetails}</p>
                )}
                {settings.zelleDetails && (
                  <p className="whitespace-pre-wrap break-words"><strong>Zelle:</strong> {settings.zelleDetails}</p>
                )}
                {!settings.contactPhone && !settings.contactEmail && (
                  <p>Instagram: @{settings.instagramHandle}</p>
                )}
              </div>
            </div>
          )}

          {/* Stylist */}
          <div className="bg-surface-container rounded-xl p-4 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-surface-container-high flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">person</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-style-title-sm text-on-surface font-semibold truncate">
                      {settings.businessName}
                    </span>
                  </div>
                  <span className="text-style-body-sm text-primary">
                    @{settings.instagramHandle}
                  </span>
                </div>
              </div>
              <a
                href={`https://instagram.com/${settings.instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-surface-container-high hover:bg-surface-bright text-primary text-style-label-md flex items-center gap-1.5 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>{t.dmLabel}</span>
              </a>
            </div>
          </div>

          {/* Location */}
          <div className="bg-surface-container rounded-xl overflow-hidden shadow-lg space-y-3 p-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">store</span>
              <span className="text-style-title-sm text-on-surface">{t.studioLocationLabel}</span>
            </div>
            <p className="text-style-body-sm text-on-surface-variant">{settings.address}</p>
          </div>

          {/* Prep guide */}
          <div className="bg-surface-container rounded-xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">checklist</span>
              <h2 className="text-style-title-md text-on-surface">{t.prepGuideTitle}</h2>
            </div>
            <div className="space-y-3">
              {t.prepItems.map((item, i) => (
                <div key={item.title} className="flex items-start gap-3 bg-surface-container-low p-3 rounded-xl">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[12px] shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-style-title-sm text-on-surface block">{item.title}</span>
                    <span className="text-style-body-sm text-on-surface-variant">{item.body}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Link
              href={`/appointments?reference=${booking.reference}`}
              className="w-full py-3.5 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface text-style-title-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[20px] text-primary">
                edit_calendar
              </span>
              <span>{t.manageAppointment}</span>
            </Link>
            <Link
              href="/"
              className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-title-sm flex items-center justify-center gap-2 text-center shadow-lg transition-all active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[20px]">home</span>
              <span>{t.returnHome}</span>
            </Link>
          </div>
        </div>
      </main>
      <BottomNav dict={dict} />
    </>
  );
}
