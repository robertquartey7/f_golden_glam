import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addOnInputSchema } from "@/lib/validation";

export async function GET() {
  const addOns = await prisma.addOn.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ addOns });
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = json ? addOnInputSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const addOn = await prisma.addOn.create({ data: parsed.data });
  return NextResponse.json({ addOn }, { status: 201 });
}
