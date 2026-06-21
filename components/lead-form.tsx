"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useCrm } from "./crm-store";
import { Lead, LeadSource, LeadStatus, Priority } from "@/lib/types";

const phonePattern = /^[6-9]\d{9}$/;

export function LeadForm({ initial }: { initial?: Lead }) {
  const router = useRouter();
  const { addLead, updateLead } = useCrm();
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") || "").replace(/\D/g, "");
    const whatsapp = String(data.get("whatsapp_number") || phone).replace(/\D/g, "");
    if (!phonePattern.test(phone) || !phonePattern.test(whatsapp)) { setError("Enter valid 10-digit Indian phone and WhatsApp numbers."); return; }
    const customerName = String(data.get("customer_name") || "").trim();
    const pickup = String(data.get("pickup_location") || "").trim();
    const destination = String(data.get("destination") || "").trim();
    if (!customerName || !pickup || !destination) { setError("Customer name, pickup city and drop city are required."); return; }
    const value = {
      customer_name: customerName, phone, whatsapp_number: whatsapp, city: String(data.get("city") || ""),
      source: String(data.get("source")) as LeadSource, trip_type: String(data.get("trip_type")) as Lead["trip_type"],
      service_type: String(data.get("service_type") || ""), pickup_location: pickup, destination,
      travel_date: String(data.get("travel_date") || ""), return_date: String(data.get("return_date") || "") || undefined,
      vehicle_type: String(data.get("vehicle_type") || ""), passenger_count: Number(data.get("passenger_count") || 1),
      budget: Number(data.get("budget") || 0), estimated_value: Number(data.get("estimated_value") || data.get("budget") || 0),
      notes: String(data.get("notes") || ""), status: String(data.get("status")) as LeadStatus,
      priority: String(data.get("priority")) as Priority, next_followup_at: String(data.get("next_followup_at") || "") || undefined,
      assigned_staff: String(data.get("assigned_staff") || "Admin"), last_contacted_at: initial?.last_contacted_at
    };
    if (initial) { updateLead(initial.id, value); router.push(`/leads/${initial.id}`); }
    else { const lead = addLead(value); router.push(`/leads/${lead.id}`); }
  }

  const field = (name: keyof Lead, label: string, type = "text", required = false) => (
    <label className="text-sm font-medium">{label}<input className="field mt-1" name={name} type={type} required={required} defaultValue={initial?.[name] as string | number | undefined} /></label>
  );

  return (
    <form onSubmit={submit} className="panel p-5">
      {error ? <div className="mb-5 rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {field("customer_name", "Customer name", "text", true)}
        {field("phone", "Phone number", "tel", true)}
        {field("whatsapp_number", "WhatsApp number", "tel", true)}
        {field("city", "City")}
        <label className="text-sm font-medium">Lead source<select className="field mt-1" name="source" defaultValue={initial?.source || "Manual"}>{["Website","Justdial","WhatsApp","Referral","Manual"].map((v) => <option key={v}>{v}</option>)}</select></label>
        {field("service_type", "Service needed")}
        {field("pickup_location", "Pickup city", "text", true)}
        {field("destination", "Drop city", "text", true)}
        {field("travel_date", "Travel date", "date", true)}
        <label className="text-sm font-medium">Trip type<select className="field mt-1" name="trip_type" defaultValue={initial?.trip_type || "One-way"}><option>One-way</option><option>Round trip</option><option>Local</option></select></label>
        {field("vehicle_type", "Vehicle type")}
        {field("passenger_count", "Passengers", "number")}
        {field("budget", "Budget", "number")}
        {field("estimated_value", "Revenue potential", "number")}
        <label className="text-sm font-medium">Status<select className="field mt-1" name="status" defaultValue={initial?.status || "New"}>{["New","Contacted","Follow-up","Hot","Quotation Sent","Converted","Trip Completed","Lost"].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label className="text-sm font-medium">Priority<select className="field mt-1" name="priority" defaultValue={initial?.priority || "Medium"}><option>Low</option><option>Medium</option><option>High</option></select></label>
        {field("next_followup_at", "Next follow-up", "datetime-local")}
        {field("assigned_staff", "Assigned staff")}
        <label className="text-sm font-medium md:col-span-2 xl:col-span-3">Notes<textarea className="field mt-1 min-h-28" name="notes" defaultValue={initial?.notes} /></label>
      </div>
      <div className="mt-5 flex gap-3"><button className="rounded-md bg-neem px-4 py-2 text-sm font-semibold text-white">{initial ? "Save changes" : "Save lead"}</button><button type="button" onClick={() => router.back()} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button></div>
    </form>
  );
}
