import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addDaysIso, isValidDateString, todayIso } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") ?? todayIso();
  const days = Math.min(Number(searchParams.get("days") ?? 14), 60);

  if (!isValidDateString(from)) {
    return NextResponse.json({ error: "Invalid 'from' date" }, { status: 400 });
  }

  const to = addDaysIso(from, days - 1);

  const slots = await prisma.slot.findMany({
    where: { date: { gte: from, lte: to } },
    orderBy: [{ date: "asc" }, { time: "asc" }],
    select: { id: true, date: true, time: true, period: true, isBooked: true },
  });

  const byDate = new Map<string, typeof slots>();
  for (const slot of slots) {
    const list = byDate.get(slot.date) ?? [];
    list.push(slot);
    byDate.set(slot.date, list);
  }

  const dates = Array.from({ length: days }, (_, i) => addDaysIso(from, i)).map(
    (date) => {
      const daySlots = byDate.get(date) ?? [];
      return {
        date,
        slots: daySlots,
        hasAvailability: daySlots.some((s) => !s.isBooked),
      };
    },
  );

  return NextResponse.json({ dates });
}
