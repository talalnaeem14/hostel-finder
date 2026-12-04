"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole, requireUser } from "@/lib/session";
import { canAccessOwn, canManageHostel } from "@/lib/permissions";
import { isObjectId } from "@/lib/hostels";
import { fieldErrors } from "@/lib/validation";
import { visitBodySchema, visitFieldsSchema, type VisitFormState } from "@/lib/visit-validation";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function formValues(fd: FormData) {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string") out[k] = v;
  });
  return out;
}

const fieldsFrom = (fd: FormData) => ({
  name: text(fd, "name"),
  phone: text(fd, "phone"),
  email: text(fd, "email"),
  date: text(fd, "date"),
  message: text(fd, "message"),
});

// Create (any logged-in user). The owner of the request is the session user.
export async function createVisitRequestAction(_prev: VisitFormState, fd: FormData): Promise<VisitFormState> {
  const user = await requireUser();

  const parsed = visitBodySchema.safeParse({ ...fieldsFrom(fd), hostelId: text(fd, "hostelId") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: formValues(fd) };

  const { hostelId, date, message, ...rest } = parsed.data;
  const hostel = await prisma.hostel.findUnique({ where: { id: hostelId }, select: { name: true } });
  if (!hostel) return { fieldErrors: { hostelId: "Please choose a hostel" }, values: formValues(fd) };

  await prisma.visitRequest.create({
    data: { ...rest, message: message || null, date: new Date(`${date}T00:00:00.000Z`), userId: user.id, hostelId },
  });

  revalidatePath("/dashboard");
  return { success: { name: rest.name, hostelName: hostel.name, date } };
}

// Edit: only the person who made the request, and only while PENDING
export async function updateVisitRequestAction(id: string, _prev: VisitFormState, fd: FormData): Promise<VisitFormState> {
  const user = await requireUser();

  if (!isObjectId(id)) return { error: "Request not found" };
  const record = await prisma.visitRequest.findUnique({ where: { id }, select: { userId: true, status: true } });
  if (!record || record.userId !== user.id) return { error: "Request not found" }; // ownership check
  if (record.status !== "PENDING") return { error: "Only pending requests can be edited" };

  const parsed = visitFieldsSchema.safeParse(fieldsFrom(fd));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: formValues(fd) };

  const { date, message, ...rest } = parsed.data;
  await prisma.visitRequest.update({
    where: { id },
    data: { ...rest, message: message || null, date: new Date(`${date}T00:00:00.000Z`) },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

// Cancel: the requester (or an admin), while PENDING
export async function cancelVisitRequestAction(id: string) {
  const user = await requireUser();

  if (!isObjectId(id)) return;
  const record = await prisma.visitRequest.findUnique({ where: { id }, select: { userId: true, status: true } });
  if (!record) return;
  if (!canAccessOwn(user, record)) redirect("/403"); // ownership check
  if (record.status !== "PENDING" && user.role !== "ADMIN") return;

  await prisma.visitRequest.delete({ where: { id } });
  revalidatePath("/dashboard");
}

// Approve or reject: ADMIN, or the OWNER of that hostel
export async function updateVisitStatusAction(id: string, status: string) {
  const user = await requireRole(["ADMIN", "OWNER"]);

  const parsedStatus = z.enum(["APPROVED", "REJECTED"]).safeParse(status);
  if (!parsedStatus.success || !isObjectId(id)) return;

  const record = await prisma.visitRequest.findUnique({
    where: { id },
    select: { hostel: { select: { ownerId: true } } },
  });
  if (!record) return;
  if (!canManageHostel(user, record.hostel)) redirect("/403"); // ownership check

  await prisma.visitRequest.update({ where: { id }, data: { status: parsedStatus.data } });
  revalidatePath("/dashboard");
}