import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateLabel, todayIso, addDaysIso } from "@/lib/dates";
import { formatSek } from "@/lib/format";

export default async function AdminDashboardPage() {
  const today = todayIso();
  const weekEnd = addDaysIso(today, 7);

  const [pendingDeposits, upcoming, totalUpcomingRevenue, todaysBookings] = await Promise.all([
    prisma.booking.count({ where: { status: { in: ["pending_deposit", "pending_approval"] } } }),
    prisma.booking.count({
      where: { slot: { date: { gte: today, lte: weekEnd } }, status: { not: "cancelled" } },
    }),
    prisma.booking.aggregate({
      where: { slot: { date: { gte: today } }, status: { not: "cancelled" } },
      _sum: { totalSek: true },
    }),
    prisma.booking.findMany({
      where: { slot: { date: today }, status: { not: "cancelled" } },
      include: { service: true, slot: true },
      orderBy: { slot: { time: "asc" } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-style-headline-md text-on-surface">Dashboard</h1>
        <p className="text-style-body-sm text-on-surface-variant">
          {formatDateLabel(today)} — here&apos;s what&apos;s happening at the studio.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Pending Booking Actions" value={String(pendingDeposits)} icon="hourglass_top" />
        <StatCard label="Bookings This Week" value={String(upcoming)} icon="event_available" />
        <StatCard
          label="Upcoming Revenue"
          value={formatSek(totalUpcomingRevenue._sum.totalSek ?? 0)}
          icon="payments"
        />
      </div>

      <div className="bg-surface-container rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-style-title-md text-on-surface">Today&apos;s Appointments</h2>
          <Link href="/admin/bookings" className="text-style-label-sm text-primary uppercase hover:underline">
            View all bookings
          </Link>
        </div>
        {todaysBookings.length === 0 ? (
          <p className="text-style-body-sm text-on-surface-variant">Nothing scheduled today.</p>
        ) : (
          <div className="flex flex-col divide-y divide-outline-variant/30">
            {todaysBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-3 gap-3">
                <div className="min-w-0">
                  <p className="text-style-body-md text-on-surface truncate">
                    {b.slot.time} — {b.clientName}
                  </p>
                  <p className="text-style-body-sm text-on-surface-variant truncate">
                    {b.service.name}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-style-label-sm uppercase px-2.5 py-1 rounded-full ${
                    b.depositPaid
                      ? "bg-primary/10 text-primary"
                      : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {b.status === "pending_approval"
                    ? "Pending approval"
                    : b.depositPaid
                      ? "Deposit paid"
                      : "Awaiting deposit"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-surface-container rounded-xl p-4 shadow-lg flex items-center gap-3">
      <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-[22px]">{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-style-headline-sm text-on-surface truncate">{value}</p>
        <p className="text-style-label-sm text-on-surface-variant uppercase">{label}</p>
      </div>
    </div>
  );
}
