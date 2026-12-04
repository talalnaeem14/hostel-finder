"use client";

export default function DeleteHostelButton({ action, name }: { action: () => Promise<void>; name: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}"? Its visit requests and favourites are removed too.`)) e.preventDefault();
      }}
    >
      <button type="submit" className="text-red-600 hover:underline">Delete</button>
    </form>
  );
}