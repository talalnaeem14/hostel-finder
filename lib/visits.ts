import type { Prisma } from "@prisma/client";
import type { SessionUser } from "@/lib/session";
import { canAccessOwn, canManageHostel } from "@/lib/permissions";

// Only these fields are ever returned
export const visitSelect = {
  id: true,
  name: true,
  phone: true,
  email: true,
  date: true,
  message: true,
  status: true,
  createdAt: true,
  userId: true,
  hostel: { select: { id: true, name: true, area: true, city: true, ownerId: true } },
} satisfies Prisma.VisitRequestSelect;

export type VisitRow = Prisma.VisitRequestGetPayload<{ select: typeof visitSelect }>;

export const dayString = (d: Date) => d.toISOString().slice(0, 10);

// who may see a request: the requester, an admin, or the owner of that hostel
export function canViewVisit(user: SessionUser, v: { userId: string; hostel: { ownerId: string } }) {
  return canAccessOwn(user, v) || canManageHostel(user, v.hostel);
}

// which requests a list endpoint returns for this user
export function visitScope(user: SessionUser): Prisma.VisitRequestWhereInput {
  if (user.role === "ADMIN") return {};
  if (user.role === "OWNER") return { OR: [{ userId: user.id }, { hostel: { ownerId: user.id } }] };
  return { userId: user.id };
}