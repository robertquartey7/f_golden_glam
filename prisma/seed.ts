import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set to the Tiger Cloud PostgreSQL connection string.");
}
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const SLOT_TIMES = ["09:30", "11:00", "13:30", "15:30", "18:00"];

function classifyPeriod(time: string): string {
  const hour = Number(time.split(":")[0]);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function isoDate(daysFromToday: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL ?? "admin@goldenglam.se";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, name: "Fitnight Agyei" },
  });

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log(
      `\n⚠️  Using default admin credentials: ${email} / ${password}\n   Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before going live.\n`,
    );
  }
}

async function seedSettings() {
  await prisma.businessSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      businessName: "Golden Glam Wig Installs",
      studioLabel: "Bergsjön Private Studio",
      address: "Bergsjön, 415 67 Gothenburg, Sweden",
      instagramHandle: "fitnight_agyei",
      depositPercent: 50,
    },
  });
}

async function seedServices() {
  const services = [
    {
      slug: "full-lace-frontal-install",
      name: "Full Lace Frontal Install",
      description:
        "Braid down, scalp prep, bald cap method, lace customization, adhesive melt, and hot comb finish.",
      priceSek: 1200,
      durationLabel: "2h 30m",
      durationMin: 150,
      badge: "Most Requested",
      featured: true,
      sortOrder: 0,
    },
    {
      slug: "closure-wig-install",
      name: "Closure Wig Install (4x4 / 5x5)",
      description:
        "Low-maintenance protective look. Includes natural flat cornrows, cap prep, and middle or side part styling.",
      priceSek: 850,
      durationLabel: "1h 45m",
      durationMin: 105,
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "wig-maintenance-revamp",
      name: "Wig Maintenance & Revamp",
      description: "Deep detox wash, silicone bath & restyle.",
      priceSek: 650,
      durationLabel: "1h 15m",
      durationMin: 75,
      sortOrder: 2,
    },
    {
      slug: "custom-plucking-bleaching",
      name: "Custom Plucking & Bleaching",
      description: "Drop-off service for brand new lace units.",
      priceSek: 450,
      durationLabel: "48h Turnaround",
      durationMin: 60,
      sortOrder: 3,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }
}

async function seedAddOns() {
  const addOns = [
    {
      name: "Knot Bleaching & Tone Tint",
      description: "Melts lace naturally against scalp undertone.",
      priceSek: 250,
      sortOrder: 0,
    },
    {
      name: "Baby Braids Base Foundation",
      description: "Ultra-flat scalp plaiting for seamless lace lay.",
      priceSek: 150,
      sortOrder: 1,
    },
    {
      name: "Silky Bone Straight Hot Press",
      description: "High-heat anti-humidity gloss finish.",
      priceSek: 180,
      sortOrder: 2,
    },
  ];

  for (const addOn of addOns) {
    const existing = await prisma.addOn.findFirst({ where: { name: addOn.name } });
    if (!existing) {
      await prisma.addOn.create({ data: addOn });
    }
  }
}

async function seedSlots() {
  // Next 21 days, closed Sundays, fixed daily time grid.
  for (let i = 1; i <= 21; i++) {
    const date = isoDate(i);
    const weekday = new Date(date).getUTCDay();
    if (weekday === 0) continue; // Sunday closed

    for (const time of SLOT_TIMES) {
      await prisma.slot.upsert({
        where: { date_time: { date, time } },
        update: {},
        create: { date, time, period: classifyPeriod(time) },
      });
    }
  }
}

async function main() {
  await seedAdmin();
  await seedSettings();
  await seedServices();
  await seedAddOns();
  await seedSlots();
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
