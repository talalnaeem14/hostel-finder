import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Hostel } from "@/types/hostel";
import type { HostelQuery } from "@/lib/hostel-validation";

// MongoDB ids are 24 hex characters. Anything else would make Prisma throw (a 500), so check first.
export const isObjectId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export const withAmenities = { amenities: { select: { name: true } } } satisfies Prisma.HostelInclude;
export type DbHostel = Prisma.HostelGetPayload<{ include: typeof withAmenities }>;

// Same shape as the Assignment 3 Hostel type, so HostelCard and the other components don't change
export function toHostel(h: DbHostel): Hostel {
  return {
    id: h.id,
    name: h.name,
    area: h.area,
    city: h.city,
    rent: h.rent,
    gender: h.gender,
    roomType: h.roomType,
    rating: h.rating,
    distanceKm: h.distanceKm,
    amenities: h.amenities.map((a) => a.name),
    image: h.image,
    description: h.description,
  };
}

export const toApiHostel = (h: DbHostel) => ({ ...toHostel(h), ownerId: h.ownerId });

// Find or create each amenity by name and return refs for connect / set
export async function amenityRefs(names: string[]) {
  const unique = [...new Set(names)];
  const rows = await Promise.all(
    unique.map((name) =>
      prisma.amenity.upsert({ where: { name }, update: {}, create: { name }, select: { id: true } }),
    ),
  );
  return rows.map((r) => ({ id: r.id }));
}

export async function getAllHostels(): Promise<Hostel[]> {
  const rows = await prisma.hostel.findMany({ include: withAmenities, orderBy: { createdAt: "asc" } });
  return rows.map(toHostel);
}

export async function getHostelById(id: string): Promise<Hostel | null> {
  if (!isObjectId(id)) return null;
  const row = await prisma.hostel.findUnique({ where: { id }, include: withAmenities });
  return row ? toHostel(row) : null;
}

// For C's shortlist page
export async function getHostelsByIds(ids: string[]): Promise<Hostel[]> {
  const valid = ids.filter(isObjectId);
  if (valid.length === 0) return [];
  const rows = await prisma.hostel.findMany({ where: { id: { in: valid } }, include: withAmenities });
  return rows.map(toHostel);
}

// For the home page
export async function getFeaturedHostels(take = 3): Promise<Hostel[]> {
  const rows = await prisma.hostel.findMany({ include: withAmenities, orderBy: { rating: "desc" }, take });
  return rows.map(toHostel);
}

// For GET /api/hostels
export async function listHostels(query: HostelQuery) {
  const { q, area, gender, roomType, maxRent, page, limit } = query;

  const where: Prisma.HostelWhereInput = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { area: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(area ? { area: { equals: area, mode: "insensitive" } } : {}),
    ...(gender ? { gender } : {}),
    ...(roomType ? { roomType } : {}),
    ...(maxRent ? { rent: { lte: maxRent } } : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.hostel.count({ where }),
    prisma.hostel.findMany({
      where,
      include: withAmenities,
      orderBy: [{ rating: "desc" }, { name: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    data: rows.map(toApiHostel),
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}