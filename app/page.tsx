"use client";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { Money, PriorityBadge, StatusBadge } from "@/components/badges";
import { useCrm } from "@/components/crm-store";

export default function DashboardPage() {
  const { leads, activities, ready } = useCrm(); const today = new Date().toISOString().slice(0,10);
  const due = leads.filter((lead) => lead.next_followup_at?.slice(0,10) === today && !["Converted","Lost"].includes(lead.status));
  const stats = [["Total leads",leads.length],["New leads",leads.filter((l)=>l.status==="New").length],["Due today",due.length],["Hot leads",leads.filter((l)=>l.status==="Hot").length],["Converted",leads.filter((l)=>l.status==="Converted").length],["Lost",leads.filter((l)=>l.status==="Lost").length],["Reviews requested",leads.filter((l)=>l.review_requested).length],["Reviews pending",leads.filter((l)=>l.review_requested&&!l.review_submitted).length],["Reviews received",leads.filter((l)=>l.review_submitted).length]];
  const potential = leads.filter((l)=>!['Converted','Trip Completed','Lost'].includes(l.status)).reduce((s,l)=>s+l.estimated_value,0);
  return <><PageHeader eyebrow="Admin dashboard" title="NexaLead CRM" action={<Link href="/leads/new" className="rounded-md bg-neem px-4 py-2 text-sm font-semibold text-white">Add lead</Link>} />
    {!ready ? <div className="panel p-8">Loading dashboard...</div> : <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label,value])=><div key={label} className="panel p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}<div className="panel border-l-4 border-l-neem p-4 sm:col-span-2"><p className="text-sm text-slate-500">Revenue potential</p><p className="mt-2 text-3xl font-bold text-neem"><Money amount={potential}/></p></div></section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]"><div className="panel overflow-hidden"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Upcoming follow-ups</h2></div>{leads.filter((l)=>l.next_followup_at&&!['Converted','Lost'].includes(l.status)).slice(0,6).map((lead)=><Link key={lead.id} href={`/leads/${lead.id}`} className="grid gap-2 border-b border-slate-100 px-5 py-4 hover:bg-slate-50 sm:grid-cols-[1fr_auto]"><div><div className="font-semibold">{lead.customer_name}</div><div className="text-sm text-slate-500">{new Date(lead.next_followup_at!).toLocaleString("en-IN")} · {lead.pickup_location} to {lead.destination}</div></div><div className="flex items-center gap-2"><PriorityBadge priority={lead.priority}/><StatusBadge status={lead.status}/></div></Link>)}</div>
      <div className="panel"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Recent activity</h2></div><div className="space-y-4 p-5">{activities.slice(0,7).map((a)=><div key={a.id} className="border-l-2 border-marigold pl-3"><p className="text-sm font-medium">{a.customer_name}</p><p className="mt-1 text-sm text-slate-600">{a.message}</p></div>)}</div></div></section>
    </>}
  </>;
}
