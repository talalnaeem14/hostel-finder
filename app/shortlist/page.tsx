import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ShortlistView from "@/components/ShortlistView";
import { requireUser } from "@/lib/session";
import { getFavouriteHostelIds } from "@/lib/favourites";
import { getHostelsByIds } from "@/lib/hostels";

export const metadata: Metadata = {
  title: "Shortlist",
  description: "Your saved student hostels in one place.",
};

export default async function ShortlistPage() {
  const user = await requireUser(); // logged out -> /login
  const ids = await getFavouriteHostelIds(user.id); // only MY favourites
  const found = await getHostelsByIds(ids);
  const order = new Map(ids.map((id, i) => [id, i]));
  const hostels = found.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <SectionHeading
        title="Your shortlist"
        subtitle="Hostels you saved. Request a visit for the ones you like."
      />
      <div className="mt-8">
        <ShortlistView hostels={hostels} />
      </div>
    </div>
  );
}