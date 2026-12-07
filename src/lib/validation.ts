import { z } from "zod";

export const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  slotId: z.string().min(1),
  addOnIds: z.array(z.string()).default([]),
  clientName: z.string().trim().min(2, "Please enter your full name").max(120),
  clientPhone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone number")
    .max(30),
  clientEmail: z.string().trim().email(),
  instagram: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const bookingLookupSchema = z.object({
  reference: z.string().trim().min(1).optional(),
  phone: z.string().trim().min(6).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const serviceInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(1).max(2000),
  priceSek: z.coerce.number().int().min(0),
  durationLabel: z.string().trim().min(1).max(40),
  durationMin: z.coerce.number().int().min(5).max(600),
  imageUrl: z.union([
    z.string().trim().url(),
    z.string().regex(/^\/service-images\/[a-f0-9-]+\.(?:jpg|png|webp)$/i),
    z.literal(""),
  ]).optional(),
  badge: z.string().trim().max(60).optional().or(z.literal("")),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const addOnInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(1).max(500),
  priceSek: z.coerce.number().int().min(0),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const slotInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  times: z.array(z.string().regex(/^\d{2}:\d{2}$/)).min(1),
});

export const settingsInputSchema = z.object({
  businessName: z.string().trim().min(1).max(120),
  studioLabel: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(200),
  contactPhone: z.string().trim().max(40).optional().or(z.literal("")),
  contactEmail: z
    .union([z.string().trim().email(), z.literal("")])
    .optional(),
  cashAppDetails: z.string().trim().max(300).optional().or(z.literal("")),
  zelleDetails: z.string().trim().max(300).optional().or(z.literal("")),
  instagramHandle: z.string().trim().max(60),
  depositPercent: z.coerce.number().int().min(0).max(100),
});

export const bookingStatusUpdateSchema = z.object({
  status: z
    .enum(["pending_deposit", "pending_approval", "confirmed", "cancelled", "completed"])
    .optional(),
  receivedDepositSek: z.coerce.number().int().min(0).optional(),
});
