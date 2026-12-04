"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { isObjectId } from "@/lib/hostels";

export type ToggleResult = { ok: true; saved: boolean } | { ok: false; error: string };

// Save or unsave a hostel for the logged-in user
export async function toggleFavouriteAction(hostelId: string): Promise<ToggleResult> {
  const user = await getSessionUser(); // session check on the server
  if (!user) return { ok: false, error: "login" };
  if (!isObjectId(hostelId)) return { ok: false, error: "Hostel not found" };

  const hostel = await prisma.hostel.findUnique({ where: { id: hostelId }, select: { id: true } });
  if (!hostel) return { ok: false, error: "Hostel not found" };

  let saved = false;
  const removed = await prisma.favourite.deleteMany({ where: { userId: user.id, hostelId } });
  if (removed.count === 0) {
    try {
      await prisma.favourite.create({ data: { userId: user.id, hostelId } });
      saved = true;
    } catch (e) {
      // double click: already saved by the first request
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") saved = true;
      else throw e;
    }
  }

  revalidatePath("/shortlist");
  revalidatePath("/dashboard");
  return { ok: true, saved };
}