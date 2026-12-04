import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getFavouriteHostelIds } from "@/lib/favourites";
import { getHostelsByIds } from "@/lib/hostels";
import { dayString, visitSelect, type VisitRow } from "@/lib/visits";
import { cancelVisitRequestAction, updateVisitStatusAction } from "@/app/actions/visit-requests";
import HostelCard from "@/components/HostelCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmActionButton from "@/components/dashboard/ConfirmActionButton";

export default async function DashboardPage() {
  const user = await requireUser();
  const isStaff = user.role === "OWNER" || user.role === "ADMIN";

  const [mine, favouriteIds, received] = await Promise.all([
    // only MY requests
    prisma.visitRequest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: visitSelect,
    }),
    getFavouriteHostelIds(user.id),
    // owners see requests for their own hostels, admins see all
    isStaff
      ? prisma.visitRequest.findMany({
          where: user.role === "ADMIN" ? {} : { hostel: { ownerId: user.id } },
          orderBy: { createdAt: "desc" },
          select: visitSelect,
        })
      : Promise.resolve([] as VisitRow[]),
  ]);
  const favourites = await getHostelsByIds(favouriteIds.slice(0, 3));

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-slate-600">Role: {user.role}</p>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">My visit requests ({mine.length})</h2>
          <Link
            href="/visit-request"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            New request
          </Link>
        </div>

        {mine.length === 0 ? (
          <p className="rounded-lg border bg-white p-6 text-center text-slate-600">
            You haven&apos;t sent any visit requests yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3">Hostel</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {mine.map((v) => (
                  <tr key={v.id} className="border-b last:border-0">
                    <td className="p-3">
                      <Link href={`/hostels/${v.hostel.id}`} className="font-medium text-indigo-600 hover:underline">
                        {v.hostel.name}
                      </Link>
                    </td>
                    <td>{dayString(v.date)}</td>
                    <td><StatusBadge status={v.status} /></td>
                    <td>
                      {v.status === "PENDING" && (
                        <div className="flex items-center gap-4">
                          <Link href={`/dashboard/requests/${v.id}/edit`} className="text-indigo-600 hover:underline">
                            Edit
                          </Link>
                          <ConfirmActionButton
                            action={cancelVisitRequestAction.bind(null, v.id)}
                            label="Cancel"
                            confirmText="Cancel this visit request?"
                          />
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isStaff && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">
            {user.role === "ADMIN" ? "All visit requests" : "Requests for your hostels"} ({received.length})
          </h2>
          {received.length === 0 ? (
            <p className="rounded-lg border bg-white p-6 text-center text-slate-600">No requests yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border bg-white">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="p-3">Hostel</th>
                    <th>Requested by</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {received.map((v) => (
                    <tr key={v.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">{v.hostel.name}</td>
                      <td>
                        {v.name}
                        <span className="block text-xs text-slate-500">{v.phone} · {v.email}</span>
                      </td>
                      <td>{dayString(v.date)}</td>
                      <td><StatusBadge status={v.status} /></td>
                      <td>
                        {v.status === "PENDING" && (
                          <div className="flex gap-4">
                            <form action={updateVisitStatusAction.bind(null, v.id, "APPROVED")}>
                              <button type="submit" className="text-green-700 hover:underline">Approve</button>
                            </form>
                            <form action={updateVisitStatusAction.bind(null, v.id, "REJECTED")}>
                              <button type="submit" className="text-red-600 hover:underline">Reject</button>
                            </form>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">My shortlist ({favouriteIds.length})</h2>
          <Link href="/shortlist" className="text-sm text-indigo-600 hover:underline">View all</Link>
        </div>
        {favourites.length === 0 ? (
          <p className="rounded-lg border bg-white p-6 text-center text-slate-600">
            No saved hostels yet. Tap the heart on a hostel to save it.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favourites.map((h) => (
              <HostelCard key={h.id} hostel={h} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}