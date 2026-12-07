import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { getLocale } from "@/i18n/get-locale";
import { dictionaries } from "@/i18n/dictionaries";
import { AppointmentLookup } from "./AppointmentLookup";

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const [{ reference }, locale] = await Promise.all([searchParams, getLocale()]);
  const dict = dictionaries[locale];
  const t = dict.appointments;

  return (
    <>
      <SiteHeader title={t.headerTitle} subtitle="Golden Glam" backHref="/" locale={locale} />
      <main className="flex flex-col relative w-full pt-20 pb-28 bg-surface">
        <div className="flex flex-col w-full px-margin-mobile pb-8 gap-6 max-w-lg mx-auto">
          <p className="text-style-body-md text-on-surface-variant pt-4">{t.introText}</p>
          <AppointmentLookup initialReference={reference} dict={dict} locale={locale} />
        </div>
      </main>
      <BottomNav dict={dict} />
    </>
  );
}
