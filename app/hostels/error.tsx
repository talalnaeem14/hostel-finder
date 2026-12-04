"use client";

export default function HostelsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">We couldn&apos;t load the hostels</h1>
      <p className="mt-2 text-slate-600">Please try again in a moment.</p>
      <button
        onClick={reset}
        className="mt-6 rounded-md bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
      >
        Try again
      </button>
    </div>
  );
}