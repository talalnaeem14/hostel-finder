"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormField from "@/components/FormField";
import ConfirmationModal from "@/components/ConfirmationModal";
import type { VisitFormState } from "@/lib/visit-validation";

type HostelOption = { id: string; name: string; area: string; city: string };

interface VisitRequestFormProps {
  action: (state: VisitFormState, formData: FormData) => Promise<VisitFormState>;
  submitLabel: string;
  hostels?: HostelOption[]; // create mode: pick a hostel
  fixedHostelName?: string; // edit mode: the hostel cannot change
  defaults?: Record<string, string>;
  cancelHref?: string;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600";

export default function VisitRequestForm({
  action,
  submitLabel,
  hostels,
  fixedHostelName,
  defaults = {},
  cancelHref,
}: VisitRequestFormProps) {
  const [state, formAction, pending] = useActionState<VisitFormState, FormData>(action, {});
  const router = useRouter();
  const fe = state.fieldErrors ?? {};
  // keep what the user typed after a failed submit
  const v = (k: string) => state.values?.[k] ?? defaults[k] ?? "";

  return (
    <>
      <form action={formAction} noValidate className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
        {state.error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {state.error}
          </p>
        )}

        <FormField id="name" label="Full name" error={fe.name}>
          <input id="name" name="name" defaultValue={v("name")} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="phone" label="Phone" error={fe.phone}>
            <input id="phone" name="phone" type="tel" placeholder="0300 1234567" defaultValue={v("phone")} className={inputClass} />
          </FormField>
          <FormField id="email" label="Email" error={fe.email}>
            <input id="email" name="email" type="email" defaultValue={v("email")} className={inputClass} />
          </FormField>
        </div>

        {hostels ? (
          <FormField id="hostelId" label="Hostel" error={fe.hostelId}>
            <select id="hostelId" name="hostelId" defaultValue={v("hostelId")} className={inputClass}>
              <option value="">Select a hostel</option>
              {hostels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.area}, {h.city})
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <div>
            <p className="mb-1 text-sm font-medium text-slate-700">Hostel</p>
            <p className="rounded-md bg-slate-50 px-3 py-2 text-sm">{fixedHostelName}</p>
          </div>
        )}

        <FormField id="date" label="Preferred date" error={fe.date}>
          <input id="date" name="date" type="date" defaultValue={v("date")} className={inputClass} />
        </FormField>

        <FormField id="message" label="Message (optional)" error={fe.message}>
          <textarea id="message" name="message" rows={4} defaultValue={v("message")} className={inputClass} />
          <p className="mt-1 text-xs text-slate-500">Up to 300 characters</p>
        </FormField>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {pending ? "Saving..." : submitLabel}
          </button>
          {cancelHref && (
            <Link href={cancelHref} className="rounded-md border px-5 py-2 text-sm font-semibold hover:bg-slate-100">
              Cancel
            </Link>
          )}
        </div>
      </form>

      <ConfirmationModal
        open={!!state.success}
        name={state.success?.name ?? ""}
        hostelName={state.success?.hostelName ?? ""}
        date={state.success?.date ?? ""}
        onClose={() => router.push("/dashboard")}
      />
    </>
  );
}