import { NextRequest, NextResponse } from "next/server";
import { isValidSession } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/login" || pathname.startsWith("/api/auth/") || pathname === "/api/leads" || pathname.startsWith("/_next/") || pathname === "/favicon.ico";
  const loggedIn = await isValidSession(request.cookies.get("nexalead_session")?.value);

  if (!isPublic && !loggedIn) return NextResponse.redirect(new URL("/login", request.url));
  if (pathname === "/login" && loggedIn) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
