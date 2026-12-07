import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { BottomNav } from "@/components/BottomNav";
import { getLocale } from "@/i18n/get-locale";
import { dictionaries } from "@/i18n/dictionaries";

const LOOK_ICONS: Record<number, string> = { 1: "straighten", 2: "palette" };
const LOOK_IMAGES: ({ src: string; alt: string } | null)[] = [
  {
    src: "/golden_glam_lookbook/IMG_2873/lookbook_1.jpg",
    alt: "Auburn-red wavy install with a smooth side part and laid hairline",
  },
  null,
  null,
  {
    src: "/golden_glam_lookbook/IMG_0419/lookbook_1.jpg",
    alt: "Close-up of neat black braids and a detailed braided hairline",
  },
];

export default async function LookbookPage() {
  const [featuredService, locale] = await Promise.all([
    prisma.service.findFirst({
      where: { active: true, featured: true },
      orderBy: { sortOrder: "asc" },
    }),
    getLocale(),
  ]);
  const dict = dictionaries[locale];
  const t = dict.lookbook;
  const bookHref = featuredService ? `/book/${featuredService.id}` : "/";

  return (
    <>
      <SiteHeader title={t.headerTitle} subtitle="Golden Glam" backHref="/" locale={locale} />
      <main className="flex flex-col relative w-full pt-20 pb-28 bg-surface">
        <div className="flex flex-col w-full px-margin-mobile pb-8 gap-6 max-w-3xl mx-auto">
          <div className="pt-4 flex flex-col gap-2">
            <span className="text-style-label-sm uppercase text-primary">
              {t.verifiedStudioWork}
            </span>
            <h1 className="text-style-headline-md text-on-surface">{t.pageTitle}</h1>
            <p className="text-style-body-md text-on-surface-variant">{t.introText}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {t.looks.map((look, i) => (
              <div
                key={look.title}
                className="flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-md"
              >
                <div className="relative w-full h-40 bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-lowest flex items-center justify-center">
                  {LOOK_IMAGES[i] ? (
                    <Image
                      src={LOOK_IMAGES[i].src}
                      alt={LOOK_IMAGES[i].alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-primary text-[40px]">
                      {LOOK_ICONS[i] ?? "auto_awesome"}
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <h3 className="text-style-title-md text-on-surface">{look.title}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {look.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-style-label-sm bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={bookHref}
                    className="inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary text-style-label-md uppercase px-4 py-2.5 rounded-full shadow hover:bg-secondary transition-colors"
                  >
                    <span>{t.bookThisLook}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[22px]">verified</span>
            <p className="text-style-body-sm text-on-surface-variant">{t.footerNote}</p>
          </div>
        </div>
      </main>
      <BottomNav dict={dict} />
    </>
  );
}
