import { NextResponse } from "next/server";
import { createSessionToken, sessionMaxAge } from "@/lib/session";

export async function POST(request: Request) {
  const data = await request.formData();
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@nexalead.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  if (email !== adminEmail || password !== adminPassword) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set("nexalead_session", await createSessionToken(), { httpOnly: true, sameSite: "lax", secure: new URL(request.url).protocol === "https:", maxAge: sessionMaxAge, path: "/" });
  return response;
}
