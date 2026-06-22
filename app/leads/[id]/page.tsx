"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/chrome";
import { Money, PriorityBadge, StatusBadge } from "@/components/badges";
import { useCrm } from "@/components/crm-store";
import { TripPulseAiAssistant } from "@/components/trippulse-ai-assistant";
import { fillTemplate, googleReviewUrl, quotationMessage, reviewRequestMessage, whatsappUrl } from "@/lib/automation";

export default function LeadDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter(); const { leads, ready, templates, quotes, activities, deleteLead, setLeadStatus, requestReview, markReviewSubmitted } = useCrm();
  const lead = leads.find((item) => item.id === params.id); const [templateId, setTemplateId] = useState(templates[0]?.id || "");
  if (!ready) return <div className="panel p-8">Loading lead...</div>;
  if (!lead) return <div className="panel p-8"><h1 className="font-semibold text-red-700">Lead not found</h1><Link href="/leads" className="mt-3 inline-block text-neem">Return to leads</Link></div>;
  const selectedTemplate = templates.find((item) => item.id === templateId) || templates[0];
  const leadQuotes = quotes.filter((quote) => quote.lead_id === lead.id); const logs = activities.filter((item) => item.lead_id === lead.id);

  function remove() { if (window.confirm(`Delete ${lead!.customer_name}? This cannot be undone.`)) { deleteLead(lead!.id); router.push("/leads"); } }
  function markLost() { const reason = window.prompt("Reason for losing this lead:", "Price"); if (reason !== null) setLeadStatus(lead!.id, "Lost", reason); }
  function openWhatsApp() { if (!selectedTemplate) return; window.open(whatsappUrl(lead!.whatsapp_number, fillTemplate(selectedTemplate, lead!)), "_blank", "noopener,noreferrer"); }
  function sendReviewRequest() { requestReview(lead!.id); window.open(whatsappUrl(lead!.whatsapp_number, reviewRequestMessage(lead!.customer_name)), "_blank", "noopener,noreferrer"); }
  function saveReviewNotes() { const notes = window.prompt("Review notes:", lead!.review_notes || ""); if (notes !== null) markReviewSubmitted(lead!.id, Boolean(lead!.review_submitted), notes); }

  return (
    <>
      <PageHeader title={lead.customer_name} eyebrow={`${lead.id} · ${lead.source}`} action={<div className="flex gap-2"><Link href={`/leads/${lead.id}/edit`} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">Edit</Link><button onClick={remove} className="rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700">Delete</button></div>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="panel p-5">
            <div className="flex flex-wrap gap-2"><StatusBadge status={lead.status} /><PriorityBadge priority={lead.priority} /></div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[
              ["Phone", lead.phone], ["WhatsApp", lead.whatsapp_number], ["City", lead.city || "—"], ["Service", lead.service_type || "—"],
              ["Route", `${lead.pickup_location} to ${lead.destination}`], ["Travel date", new Date(lead.travel_date).toLocaleDateString("en-IN")],
              ["Vehicle", lead.vehicle_type || "—"], ["Passengers", String(lead.passenger_count)], ["Budget", `₹${lead.budget.toLocaleString("en-IN")}`],
              ["Assigned", lead.assigned_staff], ["Created", new Date(lead.created_at).toLocaleDateString("en-IN")], ["Last contacted", lead.last_contacted_at ? new Date(lead.last_contacted_at).toLocaleString("en-IN") : "Never"]
            ].map(([label,value]) => <div key={label} className="rounded-lg bg-road p-3"><dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl>
            <div className="mt-5 border-t border-slate-200 pt-4"><h2 className="font-semibold">Notes</h2><p className="mt-2 text-sm text-slate-600">{lead.notes || "No notes added."}</p></div>
          </section>

          <section className="panel p-5"><h2 className="font-semibold">WhatsApp Web</h2><p className="mt-1 text-sm text-slate-500">No API is used. The selected message opens for manual sending.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><select value={templateId} onChange={(e) => setTemplateId(e.target.value)} className="field">{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</select><button onClick={openWhatsApp} className="shrink-0 rounded-md bg-neem px-4 py-2 text-sm font-semibold text-white">Open WhatsApp</button></div>{selectedTemplate ? <div className="mt-4 rounded-lg bg-road p-4 text-sm text-slate-600 whitespace-pre-wrap">{fillTemplate(selectedTemplate, lead)}</div> : null}</section>

          <TripPulseAiAssistant lead={lead} activities={logs} />

          <section className="panel p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Quotation history</h2><Link href={`/quotations?lead=${lead.id}`} className="rounded-md border border-neem px-3 py-2 text-sm font-semibold text-neem">Create quotation</Link></div><div className="mt-4 space-y-3">{leadQuotes.length ? leadQuotes.map((quote) => <div key={quote.id} className="rounded-lg bg-road p-4"><div className="flex justify-between gap-3"><span className="font-semibold">{quote.vehicle_type}</span><span className="font-bold text-neem"><Money amount={quote.final_amount} /></span></div><p className="mt-1 text-sm text-slate-500">{quote.status} · Advance ₹{quote.advance_amount.toLocaleString("en-IN")}</p><a className="mt-3 inline-block text-sm font-semibold text-neem" target="_blank" href={whatsappUrl(lead.whatsapp_number, quotationMessage(lead, quote))}>Open quote in WhatsApp</a></div>) : <p className="text-sm text-slate-500">No quotations saved.</p>}</div></section>
          {(lead.status === "Trip Completed" || lead.review_requested) ? <section className="panel p-5"><h2 className="font-semibold">Google Review Management</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-road p-3 text-sm"><span className="text-slate-500">Review requested</span><strong className="mt-1 block">{lead.review_requested ? "Yes" : "No"}</strong></div><div className="rounded-lg bg-road p-3 text-sm"><span className="text-slate-500">Review submitted</span><strong className="mt-1 block">{lead.review_submitted ? "Yes" : "No"}</strong></div><div className="rounded-lg bg-road p-3 text-sm"><span className="text-slate-500">Request date</span><strong className="mt-1 block">{lead.review_request_date ? new Date(lead.review_request_date).toLocaleString("en-IN") : "—"}</strong></div><div className="rounded-lg bg-road p-3 text-sm"><span className="text-slate-500">Follow-up date</span><strong className="mt-1 block">{lead.review_followup_date ? new Date(lead.review_followup_date).toLocaleString("en-IN") : "—"}</strong></div></div><div className="mt-4 flex flex-wrap gap-2"><button onClick={sendReviewRequest} className="rounded-md bg-neem px-3 py-2 text-sm font-semibold text-white">★ Request Review</button><button onClick={()=>navigator.clipboard.writeText(googleReviewUrl)} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold">Copy Review Link</button><a href={googleReviewUrl} target="_blank" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold">Open Google Review Page</a><button onClick={()=>markReviewSubmitted(lead.id,!lead.review_submitted)} className="rounded-md border border-emerald-300 px-3 py-2 text-sm font-semibold text-emerald-800">{lead.review_submitted ? "Mark Pending" : "Mark Review Received"}</button><button onClick={saveReviewNotes} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold">Review Notes</button></div>{lead.review_notes?<p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">{lead.review_notes}</p>:null}</section> : null}
        </div>

        <aside className="space-y-6">
          <section className="panel p-5"><h2 className="font-semibold">Quick actions</h2><div className="mt-4 grid gap-2"><button onClick={() => setLeadStatus(lead.id, "Contacted")} className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">Mark as contacted</button><button onClick={() => setLeadStatus(lead.id, "Converted")} className="rounded-md bg-neem px-3 py-2 text-sm font-semibold text-white">Mark as converted</button><button onClick={() => setLeadStatus(lead.id, "Trip Completed")} className="rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white">Mark Trip as Completed</button><button onClick={markLost} className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">Mark as lost</button></div></section>
          <section className="panel p-5"><h2 className="font-semibold">Next follow-up</h2><p className="mt-2 text-lg font-bold text-neem">{lead.next_followup_at ? new Date(lead.next_followup_at).toLocaleString("en-IN") : "Not scheduled"}</p></section>
          <section className="panel p-5"><h2 className="font-semibold">Recent activity</h2><div className="mt-3 space-y-3">{logs.length ? logs.map((log) => <p key={log.id} className="border-l-2 border-marigold pl-3 text-sm text-slate-600">{log.message}</p>) : <p className="text-sm text-slate-500">No activity yet.</p>}</div></section>
        </aside>
      </div>
    </>
  );
}
