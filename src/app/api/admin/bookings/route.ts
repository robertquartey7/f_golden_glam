import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const where = status === "pending"
    ? { status: { in: ["pending_deposit", "pending_approval"] } }
    : status
      ? { status }
      : undefined;

  const bookings = await prisma.booking.findMany({
    where,
    include: { service: true, slot: true, addOns: true },
    orderBy: [{ slot: { date: "asc" } }, { slot: { time: "asc" } }],
  });

  return NextResponse.json({ bookings });
}
