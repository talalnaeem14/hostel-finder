"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="email"
          className="w-full rounded-md border px-3 py-2" />
        {fe.email && <p className="mt-1 text-sm text-red-600">{fe.email}</p>}
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password"
          className="w-full rounded-md border px-3 py-2" />
        {fe.password && <p className="mt-1 text-sm text-red-600">{fe.password}</p>}
      </div>

      <button type="submit" disabled={pending}
        className="w-full rounded-md bg-blue-600 py-2 font-medium text-white disabled:opacity-60">
        {pending ? "Signing in..." : "Log in"}
      </button>

      <p className="text-center text-sm">
        No account? <Link href="/register" className="text-blue-600 underline">Register</Link>
      </p>
    </form>
  );
}