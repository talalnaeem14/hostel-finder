"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="mb-2 text-2xl font-bold">Something went wrong</h1>
      <p className="mb-6 text-gray-600">Please try again in a moment.</p>
      <button onClick={reset} className="rounded-md bg-blue-600 px-4 py-2 text-white">Try again</button>
    </main>
  );
}