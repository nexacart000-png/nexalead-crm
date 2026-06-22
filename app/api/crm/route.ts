import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const resources = ["leads", "activities", "quotations", "whatsapp_templates", "customers"] as const;
type Resource = typeof resources[number];

function isResource(value: unknown): value is Resource {
  return resources.includes(value as Resource);
}

function cleanRecord(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined));
}

export async function GET() {
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ connected: false }, { status: 503 });

  const queries = await Promise.all(resources.map(async (resource) => {
    const { data, error } = await db.from(resource).select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return [resource, data] as const;
  }));

  return NextResponse.json({ connected: true, ...Object.fromEntries(queries) });
}

export async function POST(request: Request) {
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const body = await request.json();
  const data = cleanRecord(body.data);
  if (!isResource(body.resource) || !data) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { data: saved, error } = await db.from(body.resource).insert(data).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data: saved }, { status: 201 });
}

export async function PATCH(request: Request) {
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const body = await request.json();
  const data = cleanRecord(body.data);
  if (!isResource(body.resource) || typeof body.id !== "string" || !data) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  delete data.id;
  delete data.created_at;
  const { data: saved, error } = await db.from(body.resource).update(data).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data: saved });
}

export async function DELETE(request: Request) {
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const body = await request.json();
  if (!isResource(body.resource) || typeof body.id !== "string") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { error } = await db.from(body.resource).delete().eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
