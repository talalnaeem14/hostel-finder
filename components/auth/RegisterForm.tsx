"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";

const fields = [
  { name: "name", label: "Full name", type: "text", auto: "name" },
  { name: "email", label: "Email", type: "email", auto: "email" },
  { name: "password", label: "Password", type: "password", auto: "new-password" },
  { name: "confirmPassword", label: "Confirm password", type: "password", auto: "new-password" },
];

export default function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(registerAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>
      )}

      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-1 block text-sm font-medium">{f.label}</label>
          <input id={f.name} name={f.name} type={f.type} autoComplete={f.auto}
            className="w-full rounded-md border px-3 py-2" />
          {fe[f.name] && <p className="mt-1 text-sm text-red-600">{fe[f.name]}</p>}
        </div>
      ))}

      <button type="submit" disabled={pending}
        className="w-full rounded-md bg-blue-600 py-2 font-medium text-white disabled:opacity-60">
        {pending ? "Creating account..." : "Register"}
      </button>

      <p className="text-center text-sm">
        Already registered? <Link href="/login" className="text-blue-600 underline">Log in</Link>
      </p>
    </form>
  );
}