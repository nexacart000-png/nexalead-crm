"use client";

import { useState } from "react";
import { useCrm } from "@/components/crm-store";
import { whatsappUrl } from "@/lib/automation";
import { ActivityLog, Lead } from "@/lib/types";

const actions = [
  ["first_reply", "Generate First Reply"],
  ["whatsapp_reply", "Generate WhatsApp Reply"],
  ["call_script", "Generate Call Script"],
  ["followup_message", "Generate Follow-up Message"],
  ["quotation_message", "Generate Quotation Message"],
  ["review_request", "Generate Review Request"],
  ["customer_question", "Reply to Customer Question"],
] as const;

type Action = typeof actions[number][0];

export function TripPulseAiAssistant({ lead, activities }: { lead: Lead; activities: ActivityLog[] }) {
  const { refresh } = useCrm();
  const [reply, setReply] = useState("");
  const [customerQuestion, setCustomerQuestion] = useState("");
  const [loading, setLoading] = useState<Action | null>(null);
  const [lastAction, setLastAction] = useState<Action | null>(null);
  const [error, setError] = useState("");

  async function generate(action: Action) {
    setLoading(action); setLastAction(action); setError("");
    try {
      const response = await fetch("/api/ai-reply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action,
          customer_question: customerQuestion,
          lead: {
            id: lead.id,
            customer_name: lead.customer_name,
            phone: lead.phone,
            source: lead.source,
            status: lead.status,
            service_type: lead.service_type,
            pickup_location: lead.pickup_location,
            destination: lead.destination,
            travel_date: lead.travel_date,
            return_date: lead.return_date,
            passenger_count: lead.passenger_count,
            vehicle_type: lead.vehicle_type,
            budget: lead.budget,
            notes: lead.notes,
            conversation_history: activities.slice(0, 20).map((item) => ({ type: item.message, message: item.message, created_at: item.created_at })),
          },
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "TripPulse AI could not generate a reply.");
      setReply(result.reply);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "TripPulse AI could not generate a reply.");
    } finally { setLoading(null); }
  }

  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between gap-4"><div><h2 className="font-semibold">TripPulse AI Assistant</h2><p className="mt-1 text-sm text-slate-500">Generate a message from the current lead details and activity.</p></div><span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">Secure</span></div>
      <label className="mt-4 block text-sm font-medium">Customer question or extra context<textarea value={customerQuestion} onChange={(event) => setCustomerQuestion(event.target.value)} className="field mt-1 min-h-20" placeholder="Paste the customer's latest question when replying" /></label>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map(([value, label]) => <button key={value} type="button" disabled={Boolean(loading)} onClick={() => generate(value)} className="min-h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-sm font-semibold hover:border-neem hover:text-neem disabled:cursor-wait disabled:opacity-50">{label}</button>)}
      </div>
      {loading ? <div className="mt-4 rounded-md bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">TripPulse AI is writing...</div> : null}
      {error ? <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"><p>{error}</p><button type="button" onClick={() => lastAction && generate(lastAction)} className="mt-3 rounded-md border border-red-300 bg-white px-3 py-2 font-semibold">Retry</button></div> : null}
      {reply ? <div className="mt-4"><label className="text-sm font-medium">Generated reply<textarea value={reply} onChange={(event) => setReply(event.target.value)} className="field mt-1 min-h-36 whitespace-pre-wrap" /></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => navigator.clipboard.writeText(reply)} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold">Copy Message</button><button type="button" onClick={() => window.open(whatsappUrl(lead.whatsapp_number, reply), "_blank", "noopener,noreferrer")} className="rounded-md bg-neem px-3 py-2 text-sm font-semibold text-white">Open WhatsApp</button></div></div> : null}
    </section>
  );
}
