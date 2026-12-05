import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { deleteHostelAction } from "@/app/actions/hostels";
import DeleteHostelButton from "@/components/admin/DeleteHostelButton";

export default async function OwnerHostelsPage() {
  const user = await requireRole(["OWNER"]); // checked again on the server

  const hostels = await prisma.hostel.findMany({
    where: { ownerId: user.id }, // only MY hostels
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      area: true,
      city: true,
      rent: true,
      _count: { select: { visitRequests: true } },
    },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My hostels ({hostels.length})</h1>
        <Link
          href="/owner/hostels/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          Add hostel
        </Link>
      </div>

      {hostels.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-center text-slate-600">
          You don&apos;t own any hostels yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-3">Name</th>
                <th>Area</th>
                <th>City</th>
                <th>Rent</th>
                <th>Visit requests</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {hostels.map((h) => (
                <tr key={h.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{h.name}</td>
                  <td>{h.area}</td>
                  <td>{h.city}</td>
                  <td>{h.rent.toLocaleString()}</td>
                  <td>{h._count.visitRequests}</td>
                  <td>
                    <div className="flex items-center gap-4">
                      <Link href={`/owner/hostels/${h.id}/edit`} className="text-indigo-600 hover:underline">
                        Edit
                      </Link>
                      <DeleteHostelButton action={deleteHostelAction.bind(null, h.id)} name={h.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-sm text-slate-600">
        Requests for your hostels are on your{" "}
        <Link href="/dashboard" className="text-indigo-600 hover:underline">dashboard</Link>, where you can approve or reject them.
      </p>
    </main>
  );
}