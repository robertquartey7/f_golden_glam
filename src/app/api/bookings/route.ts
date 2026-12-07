import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBookingSchema } from "@/lib/validation";
import { generateBookingReference } from "@/lib/reference";
import { getBusinessSettings } from "@/lib/settings";
import { sendBookingConfirmation } from "@/lib/notifications";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  if (!json) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = createBookingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = parsed.data;

  const [service, slot, addOns, settings] = await Promise.all([
    prisma.service.findUnique({ where: { id: input.serviceId } }),
    prisma.slot.findUnique({ where: { id: input.slotId } }),
    prisma.addOn.findMany({ where: { id: { in: input.addOnIds }, active: true } }),
    getBusinessSettings(),
  ]);

  if (!service || !service.active) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  if (!slot) {
    return NextResponse.json({ error: "Time slot not found" }, { status: 404 });
  }
  if (slot.isBooked) {
    return NextResponse.json(
      { error: "That time slot was just booked. Please choose another." },
      { status: 409 },
    );
  }

  const addOnsSek = addOns.reduce((sum, a) => sum + a.priceSek, 0);
  const totalSek = service.priceSek + addOnsSek;
  const depositSek = Math.round((totalSek * settings.depositPercent) / 100);
  const reference = await generateBookingReference();

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const claim = await tx.slot.updateMany({
        where: { id: slot.id, isBooked: false },
        data: { isBooked: true },
      });
      if (claim.count === 0) {
        throw new Error("SLOT_TAKEN");
      }

      return tx.booking.create({
        data: {
          reference,
          status: "pending_deposit",
          serviceId: service.id,
          slotId: slot.id,
          clientName: input.clientName,
          clientPhone: input.clientPhone,
          clientEmail: input.clientEmail,
          instagram: input.instagram,
          notes: input.notes,
          serviceSek: service.priceSek,
          addOnsSek,
          totalSek,
          depositSek,
          depositPercent: settings.depositPercent,
          addOns: {
            create: addOns.map((a) => ({
              addOnId: a.id,
              name: a.name,
              priceSek: a.priceSek,
            })),
          },
        },
        include: { service: true, slot: true, addOns: true },
      });
    });

    sendBookingConfirmation({
      reference: booking.reference,
      clientName: booking.clientName,
      clientEmail: booking.clientEmail,
      clientPhone: booking.clientPhone,
      serviceName: service.name,
      date: slot.date,
      time: slot.time,
      totalSek: booking.totalSek,
      depositSek: booking.depositSek,
      depositPercent: settings.depositPercent,
      status: "Pending Deposit",
      studioLabel: settings.studioLabel,
      address: settings.address,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
    }).catch((err) => console.error("[bookings] notification failed", err));

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "That time slot was just booked. Please choose another." },
        { status: 409 },
      );
    }
    console.error("[bookings] create failed", error);
    const diagnostic = process.env.NODE_ENV === "development"
      ? {
          name: error instanceof Error ? error.name : "UnknownError",
          code:
            typeof error === "object" && error !== null && "code" in error
              ? String(error.code)
              : undefined,
        }
      : undefined;
    return NextResponse.json(
      { error: "Could not create booking", ...(diagnostic ? { diagnostic } : {}) },
      { status: 500 },
    );
  }
}
