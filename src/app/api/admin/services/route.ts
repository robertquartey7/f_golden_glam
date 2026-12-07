import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serviceInputSchema } from "@/lib/validation";

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = json ? serviceInputSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed?.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(data.name) || "service";
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.service.findUnique({ where: { slug } })) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const service = await prisma.service.create({
    data: {
      slug,
      name: data.name,
      description: data.description,
      priceSek: data.priceSek,
      durationLabel: data.durationLabel,
      durationMin: data.durationMin,
      imageUrl: data.imageUrl || null,
      badge: data.badge || null,
      featured: data.featured,
      active: data.active,
      sortOrder: data.sortOrder,
    },
  });

  return NextResponse.json({ service }, { status: 201 });
}
