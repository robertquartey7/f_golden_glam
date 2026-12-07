import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBusinessSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/i18n/get-locale";
import { dictionaries } from "@/i18n/dictionaries";
import { BookingForm } from "./BookingForm";

export default async function BookServicePage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const { serviceId } = await params;

  const [service, addOns, settings, locale] = await Promise.all([
    prisma.service.findUnique({ where: { id: serviceId } }),
    prisma.addOn.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    getBusinessSettings(),
    getLocale(),
  ]);
  const dict = dictionaries[locale];

  if (!service || !service.active) {
    notFound();
  }

  return (
    <>
      <SiteHeader
        title={dict.book.headerTitle}
        subtitle={`Golden Glam • ${settings.studioLabel}`}
        backHref="/"
        locale={locale}
      />
      <main className="flex flex-col relative w-full pt-20 pb-safe bg-surface">
        <BookingForm
          service={service}
          addOns={addOns}
          depositPercent={settings.depositPercent}
          locale={locale}
          dict={dict}
        />
      </main>
    </>
  );
}
