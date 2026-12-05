import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { isObjectId, withAmenities } from "@/lib/hostels";
import { updateHostelAction } from "@/app/actions/hostels";
import HostelForm from "@/components/admin/HostelForm";

export default async function EditOwnerHostelPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["OWNER"]);
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const h = await prisma.hostel.findUnique({ where: { id }, include: withAmenities });
  // someone else's hostel looks exactly like one that does not exist
  if (!h || h.ownerId !== user.id) notFound();

  const defaults = {
    name: h.name,
    area: h.area,
    city: h.city,
    rent: String(h.rent),
    distanceKm: String(h.distanceKm),
    rating: String(h.rating),
    gender: h.gender,
    roomType: h.roomType,
    image: h.image,
    description: h.description,
    amenities: h.amenities.map((a) => a.name).join(", "),
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Edit {h.name}</h1>
      <HostelForm
        action={updateHostelAction.bind(null, h.id)}
        submitLabel="Save changes"
        cancelHref="/owner/hostels"
        defaults={defaults}
      />
    </main>
  );
}