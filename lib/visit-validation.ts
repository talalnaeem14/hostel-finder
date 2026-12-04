import { z } from "zod";
import type { FormState } from "@/lib/validation";

const OBJECT_ID = /^[a-f\d]{24}$/i;
const PHONE = /^(\+92|0)3\d{9}$/;

// today's date in Pakistan, as YYYY-MM-DD
const todayPk = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

const isRealDate = (s: string) => {
  const d = new Date(`${s}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

// the editable fields (same rules as your Assignment 3 form)
export const visitFieldsSchema = z.object({
  name: z.string().trim().min(3, "Enter your full name (at least 3 characters)").max(60, "Name is too long"),
  phone: z
    .string()
    .trim()
    .refine((v) => PHONE.test(v.replace(/[\s-]/g, "")), "Enter a valid Pakistani mobile number, e.g. 0300 1234567"),
  email: z.string().trim().toLowerCase().min(1, "Email is required").email("Enter a valid email address"),
  date: z
    .string()
    .trim()
    .min(1, "Pick a preferred visit date")
    .refine(isRealDate, "Enter a valid date")
    .refine((s) => s >= todayPk(), "The date cannot be in the past"),
  message: z.string().trim().max(300, "Message must be 300 characters or less").optional(),
});

export const visitBodySchema = visitFieldsSchema.extend({
  hostelId: z.string().regex(OBJECT_ID, "Please choose a hostel"),
});

// PATCH: any field, plus status (only hostel owner or admin may send status)
export const visitPatchSchema = visitFieldsSchema.partial().extend({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

export const visitQuerySchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const favouriteSchema = z.object({
  hostelId: z.string().regex(OBJECT_ID, "A valid hostelId is required"),
});

export type VisitFormState = FormState & {
  values?: Record<string, string>; // keeps what the user typed after an error
  success?: { name: string; hostelName: string; date: string };
};