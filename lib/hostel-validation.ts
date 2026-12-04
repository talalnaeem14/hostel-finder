import { z } from "zod";
import type { FormState } from "@/lib/validation";

export const hostelBodySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  area: z.string().trim().min(2, "Area is required").max(80, "Area is too long"),
  city: z.string().trim().min(2, "City is required").max(60, "City is too long"),
  rent: z.coerce.number().int("Rent must be a whole number").min(1000, "Rent must be at least 1000").max(500000, "Rent is too high"),
  gender: z.enum(["Male", "Female"]),
  roomType: z.enum(["Single", "Double", "Shared"]),
  rating: z.coerce.number().min(0, "Rating is 0 to 5").max(5, "Rating is 0 to 5").optional(),
  distanceKm: z.coerce.number().min(0, "Distance cannot be negative").max(100, "Distance is too large"),
  image: z
  .string()
  .trim()
  .regex(/^\/[A-Za-z0-9_\-./]+$/, "Image must be a path like /hostels/h1.svg")
  .max(300, "Image path is too long")
  .optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(1000, "Description is too long"),
  amenities: z.array(z.string().trim().min(1).max(40)).max(15, "Too many amenities").optional(),
});

// For PATCH: every field optional
export const hostelPatchSchema = hostelBodySchema.partial();

export const hostelQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
  area: z.string().trim().max(80).optional(),
  gender: z.enum(["Male", "Female"]).optional(),
  roomType: z.enum(["Single", "Double", "Shared"]).optional(),
  maxRent: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

export type HostelQuery = z.infer<typeof hostelQuerySchema>;

// Form state that also hands the typed values back, so a failed submit keeps the user's input
export type HostelFormState = FormState & { values?: Record<string, string> };

export function firstIssue(err: z.ZodError) {
  const i = err.issues[0];
  const path = i.path.join(".");
  return path ? `${path}: ${i.message}` : i.message;
}