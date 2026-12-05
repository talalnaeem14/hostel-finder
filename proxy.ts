import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

// Built from the edge-safe config only (no Prisma here)
const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const user = req.auth?.user;

  const protectedPrefixes = ["/dashboard", "/admin", "/shortlist", "/visit-request", "/owner"];
  const isProtected = protectedPrefixes.some((p) => path === p || path.startsWith(p + "/"));

  // 1. Logged out on a protected page -> /login with callbackUrl
  if (!user && isProtected) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", path + nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Logged in on /login or /register -> their dashboard
  if (user && (path === "/login" || path === "/register")) {
    return NextResponse.redirect(new URL(user.role === "ADMIN" ? "/admin" : "/dashboard", nextUrl));
  }

  // 3. Non-admin on /admin/* -> 403 page
  if (path.startsWith("/admin") && user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/403", nextUrl));
  }

  // 4. Non-owner on /owner/* -> 403 page (admins use /admin/hostels instead)
  if ((path === "/owner" || path.startsWith("/owner/")) && user?.role !== "OWNER") {
    return NextResponse.redirect(new URL("/403", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/shortlist/:path*",
    "/visit-request/:path*",
    "/owner/:path*",
    "/login",
    "/register",
  ],
};