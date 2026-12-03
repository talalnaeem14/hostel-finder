import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";

export type SessionUser = { id: string; role: Role; name?: string | null; email?: string | null };

export function homeFor(role?: Role | null) {
  return role === "ADMIN" ? "/admin" : "/dashboard";
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  return session?.user ?? null;
}

// Not logged in -> /login. Use at the top of pages and Server Actions.
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

// Logged in but wrong role -> /403
export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/403");
  return user;
}