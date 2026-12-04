"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { HostelFormState } from "@/lib/hostel-validation";

type Defaults = Record<string, string>;

type Props = {
  action: (state: HostelFormState, formData: FormData) => Promise<HostelFormState>;
  submitLabel: string;
  cancelHref: string;
  defaults?: Defaults;
};

const input = "w-full rounded-md border px-3 py-2";

export default function HostelForm({ action, submitLabel, cancelHref, defaults = {} }: Props) {
  const [state, formAction, pending] = useActionState<HostelFormState, FormData>(action, {});
  const fe = state.fieldErrors ?? {};
  // keep what the user typed after a failed submit
  const v = (k: string) => state.values?.[k] ?? defaults[k] ?? "";

  const field = (name: string, label: string, type = "text", extra = {}) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={name} name={name} type={type} defaultValue={v(name)} className={input} {...extra} />
      {fe[name] && <p className="mt-1 text-sm text-red-600">{fe[name]}</p>}
    </div>
  );

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>
      )}

      {field("name", "Name")}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("area", "Area")}
        {field("city", "City")}
        {field("rent", "Monthly rent (PKR)", "number")}
        {field("distanceKm", "Distance from campus (km)", "number", { step: "0.1" })}
        {field("rating", "Rating (0 to 5, optional)", "number", { step: "0.1" })}
        {field("image", "Image path (optional)")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gender" className="mb-1 block text-sm font-medium">Gender</label>
          <select id="gender" name="gender" defaultValue={v("gender") || "Male"} className={input}>
            <option>Male</option>
            <option>Female</option>
          </select>
          {fe.gender && <p className="mt-1 text-sm text-red-600">{fe.gender}</p>}
        </div>
        <div>
          <label htmlFor="roomType" className="mb-1 block text-sm font-medium">Room type</label>
          <select id="roomType" name="roomType" defaultValue={v("roomType") || "Single"} className={input}>
            <option>Single</option>
            <option>Double</option>
            <option>Shared</option>
          </select>
          {fe.roomType && <p className="mt-1 text-sm text-red-600">{fe.roomType}</p>}
        </div>
      </div>

      {field("amenities", "Amenities (comma separated, e.g. WiFi, Mess, AC)")}

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
        <textarea id="description" name="description" rows={4} defaultValue={v("description")} className={input} />
        {fe.description && <p className="mt-1 text-sm text-red-600">{fe.description}</p>}
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={pending}
          className="rounded-md bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {pending ? "Saving..." : submitLabel}
        </button>
        <Link href={cancelHref} className="rounded-md border px-5 py-2 hover:bg-slate-100">Cancel</Link>
      </div>
    </form>
  );
}