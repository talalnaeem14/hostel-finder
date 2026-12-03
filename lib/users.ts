import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/validation";

// Use this select everywhere a user is returned. It never includes passwordHash.
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

const DUPLICATE = "An account with this email already exists";

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) return { ok: false as const, error: DUPLICATE };

  const passwordHash = await bcrypt.hash(input.password, 10);
  try {
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash, role: "USER" }, // role is never taken from input
      select: publicUserSelect,
    });
    return { ok: true as const, user };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false as const, error: DUPLICATE };
    }
    throw e;
  }
}