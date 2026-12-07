import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slotInputSchema } from "@/lib/validation";
import { classifyPeriod, todayIso } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") ?? todayIso();
  const to = searchParams.get("to") ?? undefined;

  const slots = await prisma.slot.findMany({
    where: { date: to ? { gte: from, lte: to } : { gte: from } },
    orderBy: [{ date: "asc" }, { time: "asc" }],
    include: {
      bookings: {
        where: { status: { not: "cancelled" } },
        take: 1,
        select: { reference: true, clientName: true, status: true },
      },
    },
  });

  return NextResponse.json({
    slots: slots.map(({ bookings, ...slot }) => ({
      ...slot,
      booking: bookings[0] ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = json ? slotInputSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const { date, times } = parsed.data;

  const created = await prisma.$transaction(
    times.map((time) =>
      prisma.slot.upsert({
        where: { date_time: { date, time } },
        update: {},
        create: { date, time, period: classifyPeriod(time) },
      }),
    ),
  );

  return NextResponse.json({ slots: created }, { status: 201 });
}
