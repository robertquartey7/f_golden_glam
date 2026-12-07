export type Locale = "en" | "sv";

export const LOCALE_COOKIE = "gg_locale";
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "sv";
}
