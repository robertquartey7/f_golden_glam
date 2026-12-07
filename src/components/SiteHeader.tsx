import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Locale } from "@/i18n/locale";
import { dictionaries } from "@/i18n/dictionaries";

export function SiteHeader({
  title,
  subtitle,
  backHref,
  locale,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  locale: Locale;
}) {
  const dict = dictionaries[locale];

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface-container-lowest/85 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
      <div className="h-20 px-margin-mobile flex items-center gap-gutter-sm max-w-3xl mx-auto">
        {backHref && (
          <Link
            href={backHref}
            aria-label={dict.common.goBack}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-high/70 text-on-surface hover:text-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">
              arrow_back_ios_new
            </span>
          </Link>
        )}
        <Logo className="h-8 w-8 shrink-0" />
        <div className="flex flex-col min-w-0">
          <span className="text-style-headline-sm text-on-surface truncate tracking-tight">
            {title}
          </span>
          {subtitle && (
            <div className="inline-flex items-center gap-1 bg-surface-container-high/80 px-2 py-0.5 rounded-full w-fit">
              <span className="material-symbols-outlined text-[12px] text-primary shrink-0">
                location_on
              </span>
              <span className="text-style-label-sm text-primary uppercase text-[10px] leading-tight truncate">
                {subtitle}
              </span>
            </div>
          )}
        </div>
        <div className="ml-auto shrink-0">
          <LanguageSwitcher locale={locale} />
        </div>
      </div>
    </header>
  );
}
