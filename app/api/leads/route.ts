import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const phonePattern = /^[6-9]\d{9}$/;
const allowedSources = new Set(["Website", "Justdial", "WhatsApp", "Referral", "Manual"]);

export async function POST(request: Request) {
  const configuredKey = process.env.LEAD_INGEST_SECRET;
  if (configuredKey && request.headers.get("x-lead-ingest-key") !== configuredKey) {
    return NextResponse.json({ error: "Unauthorized lead source." }, { status: 401 });
  }
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  const body = await request.json();
  const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
  const whatsapp = String(body.whatsapp_number || phone).replace(/\D/g, "").slice(-10);
  const customerName = String(body.customer_name || "").trim();
  const pickup = String(body.pickup_location || body.pickup_city || "").trim();
  const destination = String(body.destination || body.drop_city || "").trim();
  const travelDate = String(body.travel_date || "").trim();
  if (!customerName || !phonePattern.test(phone) || !phonePattern.test(whatsapp) || !pickup || !destination || !/^\d{4}-\d{2}-\d{2}$/.test(travelDate)) {
    return NextResponse.json({ error: "Name, valid phone, route and travel date are required." }, { status: 400 });
  }

  const source = allowedSources.has(body.source) ? body.source : "Website";
  const lead = {
    customer_name: customerName,
    phone,
    whatsapp_number: whatsapp,
    city: String(body.city || pickup).trim(),
    source,
    trip_type: body.trip_type || "One-way",
    service_type: String(body.service_type || body.service_needed || "Travel enquiry"),
    pickup_location: pickup,
    destination,
    travel_date: travelDate,
    return_date: body.return_date || null,
    vehicle_type: String(body.vehicle_type || "To be confirmed"),
    passenger_count: Math.max(1, Number(body.passenger_count) || 1),
    budget: Math.max(0, Number(body.budget) || 0),
    estimated_value: Math.max(0, Number(body.estimated_value ?? body.budget) || 0),
    notes: String(body.notes || ""),
    status: "New",
    priority: body.priority === "High" || body.priority === "Low" ? body.priority : "Medium",
    assigned_staff: "Admin",
  };
  const { data, error } = await db.from("leads").insert(lead).select("id, customer_name, status, created_at").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ lead: data }, { status: 201 });
}
