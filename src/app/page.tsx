import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getBusinessSettings } from "@/lib/settings";
import { formatSek } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { getLocale } from "@/i18n/get-locale";
import { dictionaries } from "@/i18n/dictionaries";
import { interpolate } from "@/i18n/interpolate";

export default async function HomePage() {
  const [services, settings, locale] = await Promise.all([
    prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    getBusinessSettings(),
    getLocale(),
  ]);
  const dict = dictionaries[locale];

  const featured = services.filter((s) => s.featured);
  const quick = services.filter((s) => !s.featured);

  return (
    <>
      <SiteHeader title="Golden Glam" subtitle={settings.studioLabel} locale={locale} />
      <main className="flex flex-col relative w-full pt-20 pb-28 bg-surface">
        <div className="flex flex-col w-full">
          {/* Hero */}
          <div className="relative w-full overflow-hidden bg-surface-container-low px-margin-mobile pt-6 pb-7">
            <div className="absolute -top-24 -right-16 w-64 h-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col gap-4 max-w-3xl mx-auto w-full">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-surface-container-high px-2.5 py-1 rounded-full shadow-sm">
                  <div className="flex text-primary">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="material-symbols-outlined text-[15px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <span className="text-style-label-sm text-on-surface font-semibold">5.0</span>
                  <span className="text-style-body-sm text-on-surface-variant text-[11px]">
                    {dict.home.reviewsSuffix}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-on-surface-variant text-style-label-sm uppercase text-[10px]">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span>{dict.home.gothenburgAtelier}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-style-headline-lg-mobile md:text-style-headline-xl text-on-surface leading-tight">
                  {dict.home.heroTitle}
                </h1>
                <p className="text-style-body-md text-on-surface-variant max-w-lg">
                  {dict.home.heroSubtitleBefore}{" "}
                  <span className="text-primary font-semibold">
                    @{settings.instagramHandle}
                  </span>{" "}
                  {dict.home.heroSubtitleAfter}
                </p>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="#services"
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-label-md uppercase py-3.5 px-6 rounded-full shadow-lg active:scale-[0.98] transition-transform"
                >
                  <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                  <span>{dict.home.bookAppointment}</span>
                </a>
                <Link
                  href="/lookbook"
                  className="flex items-center justify-center p-3.5 rounded-full bg-surface-container-high text-primary hover:bg-surface-container-highest transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Service menu */}
          <div
            id="services"
            className="flex flex-col gap-5 px-margin-mobile py-6 bg-surface-container-lowest"
          >
            <div className="max-w-3xl mx-auto w-full flex flex-col gap-5">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-style-label-sm uppercase text-primary">
                    {dict.home.serviceMenuLabel}
                  </span>
                  <h2 className="text-style-headline-md text-on-surface">
                    {dict.home.featuredInstallsTitle}
                  </h2>
                </div>
                <div className="inline-flex items-center gap-1 bg-surface-container-high px-2.5 py-1 rounded-full text-secondary text-style-label-sm">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  <span>{dict.home.sekCurrency}</span>
                </div>
              </div>

              {services.length === 0 ? (
                <p className="text-style-body-md text-on-surface-variant">
                  {dict.home.noServicesYet}
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {featured.map((service) => (
                    <div
                      key={service.id}
                      className="flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-md transition-all hover:bg-surface-container-high"
                    >
                      {service.imageUrl && (
                        <div className="relative h-44 w-full">
                          <Image
                            src={service.imageUrl}
                            alt={service.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 768px"
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="relative w-full h-14 flex items-center justify-between px-4 bg-surface-container-high/60">
                        {service.badge && (
                          <span className="text-style-label-sm text-primary uppercase">
                            {service.badge}
                          </span>
                        )}
                        <span className="ml-auto inline-flex items-center gap-1 text-on-surface">
                          <span className="material-symbols-outlined text-[14px] text-primary">
                            schedule
                          </span>
                          <span className="text-style-label-sm">{service.durationLabel}</span>
                        </span>
                      </div>
                      <div className="p-4 flex flex-col gap-3">
                        <div>
                          <h3 className="text-style-title-md text-on-surface">{service.name}</h3>
                          <p className="text-style-body-sm text-on-surface-variant mt-0.5">
                            {service.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex flex-col">
                            <span className="text-style-label-sm text-on-surface-variant uppercase">
                              {dict.home.priceLabel}
                            </span>
                            <span className="text-style-headline-sm text-primary font-bold">
                              {formatSek(service.priceSek)}
                            </span>
                          </div>
                          <Link
                            href={`/book/${service.id}`}
                            className="inline-flex items-center gap-1.5 bg-primary text-on-primary text-style-label-md uppercase px-4 py-2.5 rounded-full shadow hover:bg-secondary transition-colors"
                          >
                            <span>{dict.home.bookNow}</span>
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_forward
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}

                  {quick.length > 0 && (
                    <div className="grid grid-cols-1 gap-3">
                      {quick.map((service) => (
                        <div
                          key={service.id}
                          className="bg-surface-container p-4 rounded-xl flex items-center justify-between gap-3 shadow-sm hover:bg-surface-container-high transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 overflow-hidden text-primary">
                              {service.imageUrl ? (
                                <Image
                                  src={service.imageUrl}
                                  alt={service.name}
                                  fill
                                  sizes="48px"
                                  unoptimized
                                  className="object-cover"
                                />
                              ) : (
                                <span className="material-symbols-outlined text-[24px]">spa</span>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <h4 className="text-style-title-sm text-on-surface truncate">
                                {service.name}
                              </h4>
                              <p className="text-style-body-sm text-on-surface-variant truncate">
                                {service.description}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-style-label-md text-primary">
                                  {formatSek(service.priceSek)}
                                </span>
                                <span className="text-on-surface-variant text-[11px]">
                                  • {service.durationLabel}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Link
                            href={`/book/${service.id}`}
                            className="shrink-0 bg-surface-container-highest text-primary hover:bg-primary hover:text-on-primary p-2.5 rounded-full transition-colors"
                          >
                            <span className="material-symbols-outlined text-[20px]">add</span>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Studio info */}
          <div className="px-margin-mobile py-6 bg-surface">
            <div className="max-w-3xl mx-auto w-full bg-surface-container-low rounded-xl p-5 flex flex-col gap-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">pin_drop</span>
                  </div>
                  <div>
                    <h3 className="text-style-title-md text-on-surface">{settings.studioLabel}</h3>
                    <p className="text-style-body-sm text-on-surface-variant">{settings.address}</p>
                  </div>
                </div>
                <span className="text-style-label-sm bg-surface-container-highest text-primary px-2.5 py-1 rounded-full uppercase">
                  {dict.home.privateAtelierBadge}
                </span>
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    verified_user
                  </span>
                  <span className="text-style-title-sm text-on-surface">
                    {dict.home.studioPoliciesTitle}
                  </span>
                </div>
                <ul className="space-y-2 text-style-body-sm text-on-surface-variant">
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>{dict.home.policy1}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>
                      {dict.home.policy2Before}
                      <strong>{dict.home.policy2Bold}</strong>
                      {dict.home.policy2After}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>{dict.home.policy3}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="px-margin-mobile py-6 bg-surface flex flex-col items-center text-center gap-3">
            <div className="flex items-center gap-1 text-primary">
              <span className="material-symbols-outlined text-[20px]">spa</span>
              <span className="text-style-headline-sm">Golden Glam</span>
            </div>
            <p className="text-style-body-sm text-on-surface-variant max-w-xs">
              {interpolate(dict.home.footerTagline, { handle: settings.instagramHandle })}
            </p>
            <a
              href={`https://instagram.com/${settings.instagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-style-label-sm text-primary uppercase bg-surface-container-high px-4 py-2 rounded-full mt-1"
            >
              <span className="material-symbols-outlined text-[16px]">photo_camera</span>
              <span>{interpolate(dict.home.followCta, { handle: settings.instagramHandle })}</span>
            </a>
          </div>
        </div>
      </main>
      <BottomNav dict={dict} />
    </>
  );
}
