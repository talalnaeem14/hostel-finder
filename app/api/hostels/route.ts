import { NextResponse } from "next/server";
import { badRequest, requireApiUser, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { amenityRefs, listHostels, toApiHostel, withAmenities } from "@/lib/hostels";
import { firstIssue, hostelBodySchema, hostelQuerySchema } from "@/lib/hostel-validation";

// Public: GET /api/hostels?q=&area=&gender=&roomType=&maxRent=&page=&limit=
export async function GET(request: Request) {
  try {
    const raw = Object.fromEntries(
      [...new URL(request.url).searchParams].filter(([, value]) => value !== ""),
    );
    const parsed = hostelQuerySchema.safeParse(raw);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));

    return NextResponse.json(await listHostels(parsed.data));
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// ADMIN or OWNER only. The owner is always the logged-in user.
export async function POST(request: Request) {
  try {
    const result = await requireApiUser(["ADMIN", "OWNER"]);
    if ("response" in result) return result.response; // 401 or 403
    const { user } = result;

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");

    const parsed = hostelBodySchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));

    const { amenities = [], rating = 0, image = "/hostels/h1.svg", ...rest } = parsed.data;
    const hostel = await prisma.hostel.create({
      data: {
        ...rest,
        rating,
        image,
        ownerId: user.id,
        amenities: { connect: await amenityRefs(amenities) },
      },
      include: withAmenities,
    });

    return NextResponse.json({ hostel: toApiHostel(hostel) }, { status: 201 });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}