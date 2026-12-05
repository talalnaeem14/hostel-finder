import { requireRole } from "@/lib/session";
import { createHostelAction } from "@/app/actions/hostels";
import HostelForm from "@/components/admin/HostelForm";

export default async function NewOwnerHostelPage() {
  await requireRole(["OWNER"]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Add hostel</h1>
      <HostelForm action={createHostelAction} submitLabel="Create hostel" cancelHref="/owner/hostels" />
    </main>
  );
}