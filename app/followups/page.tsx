"use client";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { PriorityBadge, StatusBadge } from "@/components/badges";
import { useCrm } from "@/components/crm-store";

export default function FollowupsPage(){
  const{leads,setLeadStatus}=useCrm(); const now=Date.now(); const today=new Date().toISOString().slice(0,10);
  const groups=[
    ["Overdue",leads.filter(l=>l.next_followup_at&&new Date(l.next_followup_at).getTime()<now&&!['Converted','Lost'].includes(l.status))],
    ["Today",leads.filter(l=>l.next_followup_at?.slice(0,10)===today&&!['Converted','Lost'].includes(l.status))],
    ["Upcoming",leads.filter(l=>l.next_followup_at&&new Date(l.next_followup_at).getTime()>=now&&l.next_followup_at.slice(0,10)!==today&&!['Converted','Lost'].includes(l.status))]
  ] as const;
  return <><PageHeader title="Follow-ups" eyebrow="Overdue, today and upcoming"/><div className="space-y-6">{groups.map(([title,items])=><section key={title} className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">{title}</h2><span className="text-sm text-slate-500">{items.length}</span></div>{items.length?items.map(lead=><div key={lead.id} className="grid gap-3 border-b border-slate-100 px-5 py-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><Link href={`/leads/${lead.id}`} className="font-semibold hover:text-neem">{lead.customer_name}</Link><p className="mt-1 text-sm text-slate-500">{new Date(lead.next_followup_at!).toLocaleString("en-IN")} · {lead.phone}</p></div><div className="flex flex-wrap gap-2"><PriorityBadge priority={lead.priority}/><StatusBadge status={lead.status}/><button onClick={()=>setLeadStatus(lead.id,"Contacted")} className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold">Mark contacted</button><button onClick={()=>setLeadStatus(lead.id,"Converted")} className="rounded-md bg-neem px-3 py-2 text-xs font-semibold text-white">Converted</button></div></div>):<div className="p-8 text-center text-sm text-slate-500">No {title.toLowerCase()} follow-ups.</div>}</section>)}</div></>;
}
