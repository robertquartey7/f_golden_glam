import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { adminLoginSchema } from "@/lib/validation";
import { setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = json ? adminLoginSchema.safeParse(json) : null;
  if (!parsed || !parsed.success) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (!admin) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  await setSessionCookie({ adminId: admin.id, email: admin.email, name: admin.name });

  return NextResponse.json({ ok: true });
}
