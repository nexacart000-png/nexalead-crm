import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/login" || pathname.startsWith("/api/auth/") || pathname.startsWith("/_next/") || pathname === "/favicon.ico";
  const loggedIn = request.cookies.get("nexalead_session")?.value === "admin";

  if (!isPublic && !loggedIn) return NextResponse.redirect(new URL("/login", request.url));
  if (pathname === "/login" && loggedIn) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
