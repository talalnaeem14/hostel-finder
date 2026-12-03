import { NextResponse } from "next/server";
import { badRequest, serverError } from "@/lib/api";
import { registerUser } from "@/lib/users";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return badRequest("Request body must be valid JSON");
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.issues[0].message);

    const result = await registerUser(parsed.data);
    if (!result.ok) return badRequest(result.error);

    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch (e) {
    console.error(e);
    return serverError();
  }
}