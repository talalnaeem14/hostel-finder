"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registerUser } from "@/lib/users";
import { homeFor } from "@/lib/session";
import { fieldErrors, loginSchema, registerSchema, type FormState } from "@/lib/validation";

// only allow same-site relative paths (blocks open redirects)
function safeCallback(url: string) {
  return url.startsWith("/") && !url.startsWith("//") ? url : null;
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  if (parsed.data.password !== String(formData.get("confirmPassword") ?? "")) {
    return { fieldErrors: { confirmPassword: "Passwords do not match" } };
  }

  const result = await registerUser(parsed.data);
  if (!result.ok) return { fieldErrors: { email: result.error } };

  // log the new user straight in (redirects on success)
  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/dashboard",
  });
  return {};
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const { email, password } = parsed.data;
  const callbackUrl = safeCallback(String(formData.get("callbackUrl") ?? ""));
  const found = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const redirectTo = callbackUrl ?? homeFor(found?.role);

  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Invalid email or password" };
    throw error; // the redirect itself is thrown, so it must not be swallowed
  }
  return {};
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}