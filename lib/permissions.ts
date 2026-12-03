import type { SessionUser } from "@/lib/session";

// Admin can manage any hostel. An owner can only manage their own.
export function canManageHostel(user: SessionUser, hostel: { ownerId: string }) {
  return user.role === "ADMIN" || (user.role === "OWNER" && hostel.ownerId === user.id);
}

// A user (or an admin) can access a record only if it belongs to them.
export function canAccessOwn(user: SessionUser, record: { userId: string }) {
  return user.role === "ADMIN" || record.userId === user.id;
}