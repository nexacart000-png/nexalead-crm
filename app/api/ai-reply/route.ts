import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const labels: Record<string, string> = {
  first_reply: "First Reply",
  whatsapp_reply: "WhatsApp Reply",
  call_script: "Call Script",
  followup_message: "Follow-up Message",
  quotation_message: "Quotation Message",
  review_request: "Review Request",
  customer_question: "Customer Question Reply",
};

export async function POST(request: Request) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const db = getSupabaseAdmin();
  if (!supabaseUrl || !serviceRoleKey || !db) return NextResponse.json({ success: false, reply: "", error: "TripPulse database connection is not configured." }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || !labels[body.action] || !body.lead?.id) return NextResponse.json({ success: false, reply: "", error: "The AI request is incomplete." }, { status: 400 });

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/generate-ai-reply`, {
      method: "POST",
      headers: { "authorization": `Bearer ${serviceRoleKey}`, "apikey": serviceRoleKey, "content-type": "application/json" },
      body: JSON.stringify({ action: body.action, lead: body.lead, customer_question: body.customer_question || "" }),
      signal: AbortSignal.timeout(45000),
    });
    const result = await response.json().catch(() => ({ success: false, reply: "", error: "TripPulse AI returned an unreadable response." }));
    if (!response.ok || !result.success || !result.reply) return NextResponse.json({ success: false, reply: "", error: result.error || "TripPulse AI could not generate a reply." }, { status: response.status || 502 });

    const activity = {
      lead_id: body.lead.id,
      customer_name: body.lead.customer_name,
      activity_type: `ai_${body.action}`,
      message: `${labels[body.action]} generated: ${result.reply}`,
      metadata: { type: labels[body.action], generated_by: "TripPulse AI" },
    };
    const { error: activityError } = await db.from("activities").insert(activity);
    if (activityError) return NextResponse.json({ success: false, reply: "", error: "The reply was generated but could not be saved to the lead timeline. Please retry." }, { status: 500 });
    return NextResponse.json({ success: true, reply: result.reply });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return NextResponse.json({ success: false, reply: "", error: timedOut ? "TripPulse AI timed out. Please retry." : "TripPulse AI is temporarily unreachable. Please retry." }, { status: 503 });
  }
}
