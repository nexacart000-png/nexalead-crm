"use client";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { Money, PriorityBadge } from "@/components/badges";
import { useCrm } from "@/components/crm-store";
import { LeadStatus } from "@/lib/types";
const statuses: LeadStatus[]=["New","Contacted","Follow-up","Hot","Quotation Sent","Converted","Trip Completed","Lost"];
export default function PipelinePage(){const{leads}=useCrm();return <><PageHeader title="Pipeline" eyebrow="Kanban view"/><div className="flex gap-4 overflow-x-auto pb-4">{statuses.map(status=><section key={status} className="w-72 shrink-0 rounded-lg border border-slate-200 bg-slate-50"><div className="flex items-center justify-between border-b border-slate-200 px-4 py-3"><h2 className="text-sm font-semibold">{status}</h2><span className="rounded-full bg-white px-2 py-1 text-xs font-semibold">{leads.filter(l=>l.status===status).length}</span></div><div className="min-h-48 space-y-3 p-3">{leads.filter(l=>l.status===status).map(lead=><Link key={lead.id} href={`/leads/${lead.id}`} className="block rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><div className="font-semibold">{lead.customer_name}</div><p className="mt-1 text-sm text-slate-500">{lead.pickup_location} to {lead.destination}</p><div className="mt-3 flex justify-between gap-2"><PriorityBadge priority={lead.priority}/><span className="text-sm font-semibold"><Money amount={lead.estimated_value}/></span></div></Link>)}</div></section>)}</div></>}
