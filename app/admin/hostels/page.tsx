import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { deleteHostelAction } from "@/app/actions/hostels";
import DeleteHostelButton from "@/components/admin/DeleteHostelButton";

export default async function AdminHostelsPage() {
  await requireRole(["ADMIN"]);

  const hostels = await prisma.hostel.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, area: true, city: true, rent: true, owner: { select: { name: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage hostels ({hostels.length})</h1>
        <Link href="/admin/hostels/new" className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
          Add hostel
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2">Name</th><th>Area</th><th>City</th><th>Rent</th><th>Owner</th><th></th>
            </tr>
          </thead>
          <tbody>
            {hostels.map((h) => (
              <tr key={h.id} className="border-b">
                <td className="py-2 font-medium">{h.name}</td>
                <td>{h.area}</td>
                <td>{h.city}</td>
                <td>{h.rent.toLocaleString()}</td>
                <td>{h.owner.name}</td>
                <td>
                  <div className="flex items-center gap-4">
                    <Link href={`/admin/hostels/${h.id}/edit`} className="text-indigo-600 hover:underline">Edit</Link>
                    <DeleteHostelButton action={deleteHostelAction.bind(null, h.id)} name={h.name} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}