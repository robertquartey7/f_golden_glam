import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingStatusUpdateSchema } from "@/lib/validation";
import { sendBookingStatusUpdateNotification } from "@/lib/notifications";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const json = await request.json().catch(() => null);
  const parsed = json ? bookingStatusUpdateSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const existing = await prisma.booking.findUnique({
    where: { id },
    include: { slot: true, service: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const receivedDepositSek = parsed.data.receivedDepositSek ?? existing.receivedDepositSek ?? 0;
  const depositNowCovered = parsed.data.receivedDepositSek === undefined
    ? existing.depositPaid || receivedDepositSek >= existing.depositSek
    : receivedDepositSek >= existing.depositSek;
  const depositJustPaid = depositNowCovered && !existing.depositPaid;

  if (existing.status === "confirmed" && parsed.data.receivedDepositSek !== undefined && !depositNowCovered) {
    return NextResponse.json(
      { error: "The recorded deposit cannot be reduced below the required amount after approval." },
      { status: 400 },
    );
  }

  const nextStatus = parsed.data.status ??
    (depositJustPaid && existing.status === "pending_deposit"
      ? "pending_approval"
      : !depositNowCovered && existing.status === "pending_approval"
        ? "pending_deposit"
        : undefined);
  const statusChanged = Boolean(nextStatus && nextStatus !== existing.status);

  if (nextStatus === "confirmed" && !depositNowCovered) {
    return NextResponse.json(
      { error: "The deposit must be marked paid before approval." },
      { status: 400 },
    );
  }

  const justCancelled = nextStatus === "cancelled" && existing.status !== "cancelled";

  const booking = await prisma.$transaction(async (tx) => {
    if (justCancelled) {
      await tx.slot.update({
        where: { id: existing.slotId },
        data: { isBooked: false },
      });
    }
    return tx.booking.update({
      where: { id },
      data: {
        ...(parsed.data.receivedDepositSek !== undefined
          ? {
              receivedDepositSek: parsed.data.receivedDepositSek,
              depositPaid: depositNowCovered,
              depositPaidAt: depositNowCovered ? existing.depositPaidAt ?? new Date() : null,
            }
          : {}),
        ...(nextStatus ? { status: nextStatus } : {}),
      },
      include: { service: true, slot: true, addOns: true },
    });
  });

  if (statusChanged) {
    const notificationStatus = booking.status;
    sendBookingStatusUpdateNotification({
      reference: booking.reference,
      clientName: booking.clientName,
      clientEmail: booking.clientEmail,
      clientPhone: booking.clientPhone,
      serviceName: booking.service.name,
      date: booking.slot.date,
      time: booking.slot.time,
      totalSek: booking.totalSek,
      depositSek: booking.depositSek,
      receivedDepositSek: booking.receivedDepositSek ?? (booking.depositPaid ? booking.depositSek : 0),
      depositPercent: booking.depositPercent,
      status: notificationStatus,
    }).catch((err) => console.error("[admin/bookings] status notification failed", err));
  }

  return NextResponse.json({ booking });
}
