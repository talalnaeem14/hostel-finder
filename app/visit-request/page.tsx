import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import VisitRequestForm from "@/components/VisitRequestForm";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { isObjectId } from "@/lib/hostels";
import { createVisitRequestAction } from "@/app/actions/visit-requests";

export const metadata: Metadata = {
  title: "Request a Visit",
  description: "Send a visit request to a student hostel.",
};

export default async function VisitRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ hostel?: string }>;
}) {
  const user = await requireUser(); // logged out -> /login
  const { hostel } = await searchParams;

  const hostels = await prisma.hostel.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, area: true, city: true },
  });
  // ?hostel= prefill, only if it is a real hostel
  const initial = hostel && isObjectId(hostel) && hostels.some((h) => h.id === hostel) ? hostel : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <SectionHeading
        title="Request a visit"
        subtitle="Fill in your details and pick a date. We'll pass it on to the hostel."
      />
      <div className="mt-8">
        <VisitRequestForm
          action={createVisitRequestAction}
          submitLabel="Send visit request"
          hostels={hostels}
          defaults={{ hostelId: initial, name: user.name ?? "", email: user.email ?? "" }}
        />
      </div>
    </div>
  );
}