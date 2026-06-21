"use client";
import { LeadForm } from "@/components/lead-form";
import { PageHeader } from "@/components/chrome";
import { useCrm } from "@/components/crm-store";
export default function EditLeadPage({ params }: { params: { id: string } }) { const { leads, ready } = useCrm(); const lead = leads.find((item) => item.id === params.id); if (!ready) return <div className="panel p-8">Loading lead...</div>; if (!lead) return <div className="panel p-8 text-red-700">Lead not found.</div>; return <><PageHeader title={`Edit ${lead.customer_name}`} eyebrow={lead.id} /><LeadForm initial={lead} /></>; }
