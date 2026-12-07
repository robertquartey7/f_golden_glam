import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addOnInputSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const json = await request.json().catch(() => null);
  const parsed = json ? addOnInputSchema.partial().safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const addOn = await prisma.addOn.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ addOn });
  } catch {
    return NextResponse.json({ error: "Add-on not found" }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    await prisma.addOn.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/addons] delete failed", error);
    return NextResponse.json(
      { error: "Could not delete this add-on. Deactivate it instead." },
      { status: 409 },
    );
  }
}
