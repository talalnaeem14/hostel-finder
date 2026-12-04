"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { canManageHostel } from "@/lib/permissions";
import { fieldErrors } from "@/lib/validation";
import { amenityRefs, isObjectId } from "@/lib/hostels";
import { hostelBodySchema, type HostelFormState } from "@/lib/hostel-validation";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function formValues(fd: FormData) {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string") out[k] = v;
  });
  return out;
}

function parseForm(fd: FormData) {
  return hostelBodySchema.safeParse({
    name: text(fd, "name"),
    area: text(fd, "area"),
    city: text(fd, "city"),
    rent: text(fd, "rent"),
    gender: text(fd, "gender"),
    roomType: text(fd, "roomType"),
    rating: text(fd, "rating") || undefined,
    distanceKm: text(fd, "distanceKm"),
    image: text(fd, "image") || undefined,
    description: text(fd, "description"),
    amenities: text(fd, "amenities").split(",").map((s) => s.trim()).filter(Boolean),
  });
}

const listFor = (role: string) => (role === "ADMIN" ? "/admin/hostels" : "/owner/hostels");

function refresh() {
  revalidatePath("/");
  revalidatePath("/hostels");
  revalidatePath("/admin/hostels");
  revalidatePath("/owner/hostels");
}

export async function createHostelAction(_prev: HostelFormState, fd: FormData): Promise<HostelFormState> {
  const user = await requireRole(["ADMIN", "OWNER"]);

  const parsed = parseForm(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: formValues(fd) };

  const { amenities = [], rating = 0, image = "/hostels/h1.svg", ...rest } = parsed.data;
  await prisma.hostel.create({
    data: { ...rest, rating, image, ownerId: user.id, amenities: { connect: await amenityRefs(amenities) } },
  });

  refresh();
  redirect(listFor(user.role));
}

export async function updateHostelAction(id: string, _prev: HostelFormState, fd: FormData): Promise<HostelFormState> {
  const user = await requireRole(["ADMIN", "OWNER"]);

  if (!isObjectId(id)) return { error: "Hostel not found" };
  const existing = await prisma.hostel.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) return { error: "Hostel not found" };
  if (!canManageHostel(user, existing)) redirect("/403"); // ownership check

  const parsed = parseForm(fd);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: formValues(fd) };

  const { amenities = [], rating, image, ...rest } = parsed.data;
  await prisma.hostel.update({
    where: { id },
    data: {
      ...rest,
      ...(rating !== undefined ? { rating } : {}),
      ...(image ? { image } : {}),
      amenities: { set: await amenityRefs(amenities) },
    },
  });

  refresh();
  redirect(listFor(user.role));
}

export async function deleteHostelAction(id: string) {
  const user = await requireRole(["ADMIN", "OWNER"]);

  if (!isObjectId(id)) return;
  const existing = await prisma.hostel.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) return;
  if (!canManageHostel(user, existing)) redirect("/403");

  await prisma.hostel.delete({ where: { id } });
  refresh();
}