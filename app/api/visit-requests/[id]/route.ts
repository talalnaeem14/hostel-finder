import { NextResponse } from "next/server";
import { badRequest, jsonError, notFound, requireApiUser, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { canAccessOwn, canManageHostel } from "@/lib/permissions";
import { isObjectId } from "@/lib/hostels";
import { firstIssue } from "@/lib/hostel-validation";
import { visitPatchSchema } from "@/lib/visit-validation";
import { canViewVisit, visitSelect } from "@/lib/visits";

type Ctx = { params: Promise<{ id: string }> };

// Requester, hostel owner or admin
export async function GET(_request: Request, { params }: Ctx) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const { id } = await params;
    if (!isObjectId(id)) return notFound("Visit request not found");
    const record = await prisma.visitRequest.findUnique({ where: { id }, select: visitSelect });
    if (!record) return notFound("Visit request not found");
    if (!canViewVisit(user, record)) return jsonError("Forbidden", 403); // changing the id in the URL does not help

    return NextResponse.json({ visitRequest: record });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// Requester edits their own PENDING request. Hostel owner or admin sets the status.
export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const { id } = await params;
    if (!isObjectId(id)) return notFound("Visit request not found");
    const record = await prisma.visitRequest.findUnique({ where: { id }, select: visitSelect });
    if (!record) return notFound("Visit request not found");
    if (!canViewVisit(user, record)) return jsonError("Forbidden", 403);

    const body = await request.json().catch(() => null);
    if (body === null) return badRequest("Request body must be valid JSON");
    const parsed = visitPatchSchema.safeParse(body);
    if (!parsed.success) return badRequest(firstIssue(parsed.error));

    const { status, ...fields } = parsed.data;
    if (status === undefined && Object.keys(fields).length === 0) return badRequest("No fields to update");

    if (status !== undefined && !canManageHostel(user, record.hostel)) {
      return jsonError("Only the hostel owner or an admin can change the status", 403);
    }
    if (Object.keys(fields).length > 0) {
      if (record.userId !== user.id) return jsonError("Forbidden", 403);
      if (record.status !== "PENDING") return badRequest("Only pending requests can be edited");
    }

    const { date, message, ...rest } = fields;
    const visitRequest = await prisma.visitRequest.update({
      where: { id },
      data: {
        ...rest,
        ...(date ? { date: new Date(`${date}T00:00:00.000Z`) } : {}),
        ...(message !== undefined ? { message: message || null } : {}),
        ...(status ? { status } : {}),
      },
      select: visitSelect,
    });

    return NextResponse.json({ visitRequest });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}

// Cancel: the requester (or an admin). Pending only, except for admins.
export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const result = await requireApiUser();
    if ("response" in result) return result.response;
    const { user } = result;

    const { id } = await params;
    if (!isObjectId(id)) return notFound("Visit request not found");
    const record = await prisma.visitRequest.findUnique({ where: { id }, select: visitSelect });
    if (!record) return notFound("Visit request not found");
    if (!canAccessOwn(user, record)) return jsonError("Forbidden", 403);
    if (record.status !== "PENDING" && user.role !== "ADMIN") {
      return badRequest("Only pending requests can be cancelled");
    }

    await prisma.visitRequest.delete({ where: { id } });
    return NextResponse.json({ message: "Visit request cancelled" });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}