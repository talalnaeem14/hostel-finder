import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="mb-2 text-4xl font-bold">403</h1>
      <p className="mb-6 text-gray-600">You don&apos;t have permission to view this page.</p>
      <Link href="/" className="text-blue-600 underline">Back to home</Link>
    </main>
  );
}