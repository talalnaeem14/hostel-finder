import { prisma } from "@/lib/prisma";

export async function getFavouriteHostelIds(userId: string): Promise<string[]> {
  const rows = await prisma.favourite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { hostelId: true },
  });
  return rows.map((r) => r.hostelId);
}