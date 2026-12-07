import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { settingsInputSchema } from "@/lib/validation";
import { getBusinessSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getBusinessSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = json ? settingsInputSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const settings = await prisma.businessSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...data },
    update: data,
  });

  return NextResponse.json({ settings });
}
