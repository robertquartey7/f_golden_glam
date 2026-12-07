import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, "");
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference")?.trim();
  const phone = searchParams.get("phone")?.trim();

  if (!reference || !phone) {
    return NextResponse.json(
      { error: "Both a booking reference and phone number are required" },
      { status: 400 },
    );
  }

  const booking = await prisma.booking.findUnique({
    where: { reference: reference.toUpperCase() },
    include: { service: true, slot: true, addOns: true },
  });

  if (!booking || normalizePhone(booking.clientPhone) !== normalizePhone(phone)) {
    return NextResponse.json({ error: "No matching booking found" }, { status: 404 });
  }

  return NextResponse.json({ booking });
}
