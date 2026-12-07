import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const slot = await prisma.slot.findUnique({ where: { id } });
  if (!slot) {
    return NextResponse.json({ error: "Slot not found" }, { status: 404 });
  }
  if (slot.isBooked) {
    return NextResponse.json(
      { error: "Cannot remove a slot that already has a booking." },
      { status: 409 },
    );
  }
  await prisma.slot.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
