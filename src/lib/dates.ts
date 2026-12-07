/** All dates in this app are plain "YYYY-MM-DD" studio-local calendar days — no timezone math. */

import type { Locale } from "@/i18n/locale";

function intlLocale(locale: Locale) {
  return locale === "sv" ? "sv-SE" : "en-US";
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function parse(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return { year, month, day, utcDate: new Date(Date.UTC(year, month - 1, day)) };
}

export function isValidDateString(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parse(value).utcDate.getTime());
}

export function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

export function addDaysIso(dateStr: string, days: number) {
  const { utcDate } = parse(dateStr);
  utcDate.setUTCDate(utcDate.getUTCDate() + days);
  return utcDate.toISOString().slice(0, 10);
}

export function formatDateLabel(dateStr: string, locale: Locale = "en") {
  const { utcDate } = parse(dateStr);
  return capitalize(
    new Intl.DateTimeFormat(intlLocale(locale), {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(utcDate),
  );
}

export function formatDateShort(dateStr: string, locale: Locale = "en") {
  const { utcDate } = parse(dateStr);
  const weekday = new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    timeZone: "UTC",
  })
    .format(utcDate)
    .replace(".", "");
  return { weekday: capitalize(weekday.slice(0, 3)), day: utcDate.getUTCDate() };
}

export function classifyPeriod(time: string): "morning" | "afternoon" | "evening" {
  const hour = Number(time.split(":")[0]);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
