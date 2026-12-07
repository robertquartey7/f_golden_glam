import { prisma } from "@/lib/prisma";

/** Generates a short, human-friendly booking reference like "GG-8942". */
export async function generateBookingReference(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const reference = `GG-${code}`;
    const existing = await prisma.booking.findUnique({ where: { reference } });
    if (!existing) return reference;
  }
  // Astronomically unlikely fallback.
  return `GG-${Date.now().toString().slice(-6)}`;
}
