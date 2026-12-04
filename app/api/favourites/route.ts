import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { badRequest, notFound, requireApiUser, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { firstIssue } from "@/lib/hostel-validation";
import { favouriteSchema } from "@/lib/visit-validation";

// Logged in: list my favourites
export async function GET() {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response; // 401
    const rows = await prisma.favourite.findMany({
      where: { userId: result.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        hostel: { select: { id: true, name: true, area: true, city: true, rent: true } },
      },
    });
    return NextResponse.json({ data: rows });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// Logged in: save a hostel. The user is always the session user.
export async function POST(request: Request) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");
    const parsed = favouriteSchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));
    const { hostelId } = parsed.data;

    const hostel = await prisma.hostel.findUnique({ where: { id: hostelId }, select: { id: true } });
    if (!hostel) return notFound("Hostel not found");

    try {
      const favourite = await prisma.favourite.create({
        data: { userId: user.id, hostelId },
        select: { id: true, hostelId: true, createdAt: true },
      });
      return NextResponse.json({ favourite }, { status: 201 });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        return badRequest("Already in your shortlist");
      }
      throw e;
    }
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// Logged in: remove one of MY favourites (body: { "hostelId": "..." })
export async function DELETE(request: Request) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");
    const parsed = favouriteSchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));

    // the userId in the filter is what stops anyone deleting another user's favourite
    const removed = await prisma.favourite.deleteMany({
      where: { userId: user.id, hostelId: parsed.data.hostelId },
    });
    if (removed.count === 0) return notFound("Not in your shortlist");

    return NextResponse.json({ message: "Removed from shortlist" });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}