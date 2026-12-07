"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/bookings", label: "Bookings", icon: "event_note" },
  { href: "/admin/services", label: "Services & Add-ons", icon: "content_cut" },
  { href: "/admin/availability", label: "Availability", icon: "calendar_month" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-surface-container-lowest border-r border-outline-variant/30 p-4 gap-6">
        <div className="flex items-center gap-2 px-2 pt-2">
          <Logo className="h-9 w-9" />
          <div className="flex flex-col min-w-0">
            <span className="text-style-title-sm text-on-surface truncate">Golden Glam</span>
            <span className="text-style-label-sm text-on-surface-variant text-[10px] uppercase">
              Studio Admin
            </span>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-style-body-md transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          <Link
            href="/"
            className="text-style-body-sm text-on-surface-variant hover:text-on-surface px-3"
          >
            ← View public site
          </Link>
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container">
            <span className="text-style-body-sm text-on-surface truncate">{adminName}</span>
            <button
              onClick={handleLogout}
              className="text-style-label-sm text-primary uppercase hover:underline"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between px-4 h-16 bg-surface-container-lowest border-b border-outline-variant/30">
          <div className="flex items-center gap-2 min-w-0">
            <Logo className="h-8 w-8" />
            <span className="text-style-title-sm text-on-surface truncate">Studio Admin</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-style-label-sm text-primary uppercase hover:underline shrink-0"
          >
            Sign out
          </button>
        </header>
        <nav className="md:hidden flex overflow-x-auto no-scrollbar gap-1 px-3 py-2 bg-surface-container-lowest border-b border-outline-variant/30">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-style-label-sm uppercase transition-colors ${
                  isActive
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface-variant"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
