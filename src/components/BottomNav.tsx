"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries";

export function BottomNav({ dict }: { dict: Dictionary }) {
  const pathname = usePathname();

  const items = [
    { href: "/", label: dict.nav.book, icon: "calendar_today" },
    { href: "/#services", label: dict.nav.services, icon: "content_cut" },
    { href: "/lookbook", label: dict.nav.gallery, icon: "auto_awesome" },
    { href: "/appointments", label: dict.nav.appointments, icon: "receipt_long" },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface-container-lowest/90 backdrop-blur-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.7)]">
      <div className="flex justify-around items-center h-20 px-margin-mobile max-w-lg mx-auto">
        {items.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("#")[0]) && item.href !== "/";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] transition-colors ${
                isActive
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[24px]">{item.icon}</span>
              <span className="text-style-label-sm text-[10px] uppercase">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
