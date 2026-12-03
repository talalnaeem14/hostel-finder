import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { getSessionUser, type SessionUser } from "@/lib/session";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}
export const badRequest = (m = "Invalid input") => jsonError(m, 400);
export const notFound = (m = "Not found") => jsonError(m, 404);
export const serverError = () => jsonError("Something went wrong", 500); // never send stack traces

// 401 if no session, 403 if the role is not allowed.
export async function requireApiUser(
  roles?: Role[],
): Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { response: jsonError("Authentication required", 401) };
  if (roles && !roles.includes(user.role)) return { response: jsonError("Forbidden", 403) };
  return { user };
}