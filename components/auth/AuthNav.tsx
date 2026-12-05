import Link from "next/link";
import { auth } from "@/auth";
import { logoutAction } from "@/app/actions/auth";

export default async function AuthNav() {
  const user = (await auth())?.user;

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/login" className="hover:text-indigo-600">Login</Link>
        <Link
          href="/register"
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-slate-500">{user.name} ({user.role})</span>
      <Link
        href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
        className="hover:text-indigo-600"
      >
        {user.role === "ADMIN" ? "Admin" : "Dashboard"}
      </Link>
      {user.role === "OWNER" && (
        <Link href="/owner/hostels" className="hover:text-indigo-600">My hostels</Link>
      )}
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-md border px-3 py-1.5 hover:bg-slate-100"
        >
          Logout
        </button>
      </form>
    </div>
  );
}