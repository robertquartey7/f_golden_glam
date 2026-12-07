import { prisma } from "@/lib/prisma";

/** Fetches the singleton business settings row, creating it with defaults if absent. */
export async function getBusinessSettings() {
  const existing = await prisma.businessSettings.findUnique({
    where: { id: "singleton" },
  });
  if (existing) return existing;
  return prisma.businessSettings.create({ data: { id: "singleton" } });
}
