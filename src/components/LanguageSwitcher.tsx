"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/i18n/locale";
import { LOCALE_COOKIE } from "@/i18n/locale";
import { setClientCookie } from "@/lib/client-cookies";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function switchTo(next: Locale) {
    if (next === locale) return;
    setClientCookie(LOCALE_COOKIE, next, 31536000);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className="flex items-center gap-0.5 bg-surface-container-high rounded-full p-0.5 shrink-0"
      aria-label="Language"
    >
      {(["en", "sv"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchTo(code)}
          disabled={isPending}
          aria-current={locale === code ? "true" : undefined}
          className={`px-2.5 py-1 rounded-full text-style-label-sm uppercase transition-colors disabled:opacity-60 ${
            locale === code
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
