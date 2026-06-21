"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/chrome";
import { Money, PriorityBadge, StatusBadge } from "@/components/badges";
import { useCrm } from "@/components/crm-store";

export default function LeadsPage() {
  const { leads, ready } = useCrm();
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [source, setSource] = useState(""); const [budget, setBudget] = useState("");
  const filtered = useMemo(() => leads.filter((lead) => {
    const text = `${lead.customer_name} ${lead.phone} ${lead.pickup_location} ${lead.destination}`.toLowerCase();
    const budgetOk = !budget || (budget === "under-10000" ? lead.budget < 10000 : budget === "10000-30000" ? lead.budget >= 10000 && lead.budget <= 30000 : lead.budget > 30000);
    return text.includes(search.toLowerCase()) && (!status || lead.status === status) && (!source || lead.source === source) && budgetOk;
  }), [leads, search, status, source, budget]);

  return (
    <>
      <PageHeader title="Leads" eyebrow={`${leads.length} total`} action={<Link href="/leads/new" className="rounded-md bg-neem px-4 py-2 text-sm font-semibold text-white">Add lead</Link>} />
      <div className="panel p-4"><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or route" />
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{["New","Contacted","Follow-up","Hot","Quotation Sent","Converted","Trip Completed","Lost"].map((v) => <option key={v}>{v}</option>)}</select>
        <select className="field" value={source} onChange={(e) => setSource(e.target.value)}><option value="">All sources</option>{["Website","Justdial","WhatsApp","Referral","Manual"].map((v) => <option key={v}>{v}</option>)}</select>
        <select className="field" value={budget} onChange={(e) => setBudget(e.target.value)}><option value="">All budgets</option><option value="under-10000">Under ₹10,000</option><option value="10000-30000">₹10,000–₹30,000</option><option value="over-30000">Over ₹30,000</option></select>
      </div></div>
      <div className="mt-4 panel overflow-hidden">
        {!ready ? <div className="p-8 text-center text-slate-500">Loading leads...</div> : filtered.length === 0 ? <div className="p-10 text-center"><h2 className="font-semibold">No leads found</h2><p className="mt-1 text-sm text-slate-500">Try changing the filters or add a new lead.</p></div> : <div className="divide-y divide-slate-100">{filtered.map((lead) => (
          <Link href={`/leads/${lead.id}`} key={lead.id} className="grid gap-3 px-5 py-4 hover:bg-slate-50 md:grid-cols-[1.1fr_1fr_150px_120px_120px] md:items-center">
            <div><div className="font-semibold">{lead.customer_name}</div><div className="text-sm text-slate-500">{lead.phone} · {lead.source}</div></div>
            <div className="text-sm"><div>{lead.pickup_location} to {lead.destination}</div><div className="text-slate-500">{lead.vehicle_type} · {lead.passenger_count} pax</div></div>
            <StatusBadge status={lead.status} /><PriorityBadge priority={lead.priority} /><div className="font-semibold"><Money amount={lead.estimated_value} /></div>
          </Link>
        ))}</div>}
      </div>
    </>
  );
}
