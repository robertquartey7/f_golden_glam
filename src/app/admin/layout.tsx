import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Studio Admin | Golden Glam",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-surface text-on-surface">{children}</div>;
}
