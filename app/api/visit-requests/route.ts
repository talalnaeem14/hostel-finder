import { NextResponse } from "next/server";
import { badRequest, notFound, requireApiUser, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { firstIssue } from "@/lib/hostel-validation";
import { visitBodySchema, visitQuerySchema } from "@/lib/visit-validation";
import { visitScope, visitSelect } from "@/lib/visits";

// Logged in. USER: own requests. OWNER: own + requests for their hostels. ADMIN: all.
// ?status=PENDING&page=1&limit=10
export async function GET(request: Request) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const raw = Object.fromEntries(
      [...new URL(request.url).searchParams].filter(([, v]) => v !== ""),
    );
    const parsed = visitQuerySchema.safeParse(raw);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));
    const { status, page, limit } = parsed.data;

    const where = { ...visitScope(user), ...(status ? { status } : {}) };
    const [total, data] = await Promise.all([
      prisma.visitRequest.count({ where }),
      prisma.visitRequest.findMany({
        where,
        select: visitSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({ data, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// Logged in: create a request. userId always comes from the session, never from the body.
export async function POST(request: Request) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");
    const parsed = visitBodySchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));

    const { hostelId, date, message, ...rest } = parsed.data;
    const hostel = await prisma.hostel.findUnique({ where: { id: hostelId }, select: { id: true } });
    if (!hostel) return notFound("Hostel not found");

    const visitRequest = await prisma.visitRequest.create({
      data: {
        ...rest,
        message: message || null,
        date: new Date(`${date}T00:00:00.000Z`),
        userId: user.id,
        hostelId,
      },
      select: visitSelect,
    });

    return NextResponse.json({ visitRequest }, { status: 201 });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}