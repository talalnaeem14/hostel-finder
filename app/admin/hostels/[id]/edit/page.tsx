import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { publicUserSelect } from "@/lib/users";

export default async function AdminPage() {
  await requireRole(["ADMIN"]); // checked again on the server

  const [users, hostels, requests, recentUsers] = await Promise.all([
    prisma.user.count(),
    prisma.hostel.count(),
    prisma.visitRequest.count(),
    prisma.user.findMany({ select: publicUserSelect, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  const stats = [
    { label: "Users", value: users },
    { label: "Hostels", value: hostels },
    { label: "Visit requests", value: requests },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Admin dashboard</h1>

      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href="/admin/hostels"
          className="inline-block rounded-md bg-indigo-600 px-4 py-2 text-white transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
        >
          Manage hostels
        </Link>
        <Link
          href="/dashboard"
          className="inline-block rounded-md border border-indigo-600 px-4 py-2 text-indigo-600 transition hover:-translate-y-0.5 hover:bg-indigo-50 hover:shadow-md"
        >
          Manage visit requests
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border p-4">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-semibold">Recent users</h2>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b"><th className="py-2">Name</th><th>Email</th><th>Role</th></tr>
        </thead>
        <tbody>
          {recentUsers.map((u) => (
            <tr key={u.id} className="border-b">
              <td className="py-2">{u.name}</td><td>{u.email}</td><td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}