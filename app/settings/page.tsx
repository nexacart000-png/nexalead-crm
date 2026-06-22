"use client";

import { PageHeader } from "@/components/chrome";
import { useCrm } from "@/components/crm-store";

export default function SettingsPage() {
  const { connected } = useCrm();
  return (
    <>
      <PageHeader title="Settings" eyebrow="Business and lead capture" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel p-5">
          <h2 className="font-semibold">CRM profile</h2>
          <div className="mt-4 grid gap-4">
            <label className="text-sm font-medium">Product name<input className="field mt-1" defaultValue="NexaLead CRM" /></label>
            <label className="text-sm font-medium">Administrator<input className="field mt-1" defaultValue="Admin" /></label>
            <label className="text-sm font-medium">Default assigned staff<input className="field mt-1" defaultValue="Admin" /></label>
            <label className="text-sm font-medium">Google review link<input className="field mt-1" placeholder="Paste Google Business review link" /></label>
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="font-semibold">Supabase database</h2>
          <p className="mt-3 text-sm text-slate-600">{connected ? "Supabase is securely connected and live records are syncing." : "Local mode is active until the secure Supabase connection is configured."}</p>
          <div className="mt-4 rounded-lg bg-road p-4 text-sm text-slate-600">The schema includes customers, leads, follow-ups, message history, quotations, bookings, vehicles, drivers, payments, templates and activity logs.</div>
        </section>

        <section className="panel p-5 xl:col-span-2">
          <h2 className="font-semibold">Lead capture options</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4"><h3 className="font-semibold text-emerald-900">Website form</h3><p className="mt-2 text-sm text-emerald-800">Recommended first. Submit directly to the Supabase leads table.</p></div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4"><h3 className="font-semibold text-amber-900">Justdial</h3><p className="mt-2 text-sm text-amber-800">Import through an available connector or enter leads manually.</p></div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4"><h3 className="font-semibold">Manual entry</h3><p className="mt-2 text-sm text-slate-600">Always available as a fast fallback for calls, WhatsApp and walk-ins.</p></div>
          </div>
        </section>
      </div>
    </>
  );
}
