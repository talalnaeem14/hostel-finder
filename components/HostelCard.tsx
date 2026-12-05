import Image from "next/image";
import Link from "next/link";
import type { Hostel } from "@/types/hostel";
import RatingBadge from "@/components/RatingBadge";
import AmenityList from "@/components/AmenityList";
import FavouriteButton from "@/components/FavouriteButton";

interface HostelCardProps {
  hostel: Hostel;
  showAmenities?: boolean;
  actions?: React.ReactNode;
}

export default function HostelCard({
  hostel,
  showAmenities = false,
  actions,
}: HostelCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <FavouriteButton
        hostelId={hostel.id}
        className="absolute right-3 top-3 z-10 transition hover:scale-110"
      />

      <Link href={`/hostels/${hostel.id}`} className="block">
        <div className="relative h-48 overflow-hidden">
          <Image
            src={hostel.image}
            alt={hostel.name}
            width={400}
            height={250}
            className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-indigo-600/95 px-3 py-1 text-sm font-bold text-white shadow">
            Rs {hostel.rent.toLocaleString()}/mo
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold transition group-hover:text-indigo-600">
              {hostel.name}
            </h3>
            <RatingBadge rating={hostel.rating} />
          </div>
          <p className="text-sm text-slate-600">
            {hostel.area}, {hostel.city}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {hostel.gender} · {hostel.roomType} · {hostel.distanceKm} km from campus
          </p>
        </div>
      </Link>

      {showAmenities && (
        <div className="px-4 pb-4">
          <AmenityList amenities={hostel.amenities.slice(0, 3)} />
        </div>
      )}

      {actions && <div className="mt-auto border-t px-4 py-3">{actions}</div>}
    </article>
  );
}