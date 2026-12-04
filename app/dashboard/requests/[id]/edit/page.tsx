import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { isObjectId } from "@/lib/hostels";
import { dayString, visitSelect } from "@/lib/visits";
import { updateVisitRequestAction } from "@/app/actions/visit-requests";
import VisitRequestForm from "@/components/VisitRequestForm";

export default async function EditVisitRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const v = await prisma.visitRequest.findUnique({ where: { id }, select: visitSelect });
  // someone else's request looks exactly like one that does not exist
  if (!v || v.userId !== user.id) notFound();
  if (v.status !== "PENDING") redirect("/dashboard");

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Edit visit request</h1>
      <VisitRequestForm
        action={updateVisitRequestAction.bind(null, v.id)}
        submitLabel="Save changes"
        fixedHostelName={v.hostel.name}
        defaults={{
          name: v.name,
          phone: v.phone,
          email: v.email,
          date: dayString(v.date),
          message: v.message ?? "",
        }}
        cancelHref="/dashboard"
      />
    </main>
  );
}