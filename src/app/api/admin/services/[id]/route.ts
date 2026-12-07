import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serviceInputSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const json = await request.json().catch(() => null);
  const parsed = json ? serviceInputSchema.partial().safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    const service = await prisma.service.update({
      where: { id },
      data: {
        ...data,
        imageUrl: data.imageUrl === "" ? null : data.imageUrl,
        badge: data.badge === "" ? null : data.badge,
      },
    });
    return NextResponse.json({ service });
  } catch {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/services] delete failed", error);
    return NextResponse.json(
      {
        error:
          "Could not delete this service — it likely has existing bookings. Deactivate it instead.",
      },
      { status: 409 },
    );
  }
}
