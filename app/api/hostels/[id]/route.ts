import { NextResponse } from "next/server";
import { badRequest, notFound, requireApiUser, serverError, jsonError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { canManageHostel } from "@/lib/permissions";
import { amenityRefs, isObjectId, toApiHostel, withAmenities } from "@/lib/hostels";
import { firstIssue, hostelPatchSchema } from "@/lib/hostel-validation";

type Ctx = { params: Promise<{ id: string }> };

// Public
export async function GET(_request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    if (!isObjectId(id)) return notFound("Hostel not found");

    const hostel = await prisma.hostel.findUnique({ where: { id }, include: withAmenities });
    if (!hostel) return notFound("Hostel not found");

    return NextResponse.json({ hostel: toApiHostel(hostel) });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// ADMIN, or the OWNER of this hostel
export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const result = await requireApiUser(["ADMIN", "OWNER"]);
    if ("response" in result) return result.response;
    const { user } = result;

    const { id } = await params;
    if (!isObjectId(id)) return notFound("Hostel not found");

    const existing = await prisma.hostel.findUnique({ where: { id }, select: { ownerId: true } });
    if (!existing) return notFound("Hostel not found");
    if (!canManageHostel(user, existing)) return jsonError("Forbidden", 403);

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");

    const parsed = hostelPatchSchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));
    if (Object.keys(parsed.data).length === 0) return badRequest("No fields to update");

    const { amenities, ...fields } = parsed.data;
    const hostel = await prisma.hostel.update({
      where: { id },
      data: {
        ...fields,
        ...(amenities ? { amenities: { set: await amenityRefs(amenities) } } : {}),
      },
      include: withAmenities,
    });

    return NextResponse.json({ hostel: toApiHostel(hostel) });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// ADMIN, or the OWNER of this hostel
export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const result = await requireApiUser(["ADMIN", "OWNER"]);
    if ("response" in result) return result.response;
    const { user } = result;

    const { id } = await params;
    if (!isObjectId(id)) return notFound("Hostel not found");

    const existing = await prisma.hostel.findUnique({ where: { id }, select: { ownerId: true } });
    if (!existing) return notFound("Hostel not found");
    if (!canManageHostel(user, existing)) return jsonError("Forbidden", 403);

    await prisma.hostel.delete({ where: { id } }); // favourites and visit requests cascade
    return NextResponse.json({ message: "Hostel deleted" });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}