"use client";

import { useState } from "react";
import { fillTemplate, whatsappUrl } from "@/lib/automation";
import { Lead, MessageLog, MessageTemplate } from "@/lib/types";

export function MessageActions({ lead, templates, initialLogs }: { lead: Lead; templates: MessageTemplate[]; initialLogs: MessageLog[] }) {
  const [pending, setPending] = useState<{ template: MessageTemplate; text: string } | null>(null);
  const [logs, setLogs] = useState(initialLogs);

  function openMessage(template: MessageTemplate) {
    const text = fillTemplate(template, lead);
    window.open(whatsappUrl(lead.phone, text), "_blank", "noopener,noreferrer");
    setPending({ template, text });
  }

  function markSent() {
    if (!pending) return;
    setLogs((items) => [
      { id: `local-${Date.now()}`, lead_id: lead.id, message_type: pending.template.name, message_text: pending.text, sent_time: new Date().toISOString(), sent_by: "Admin" },
      ...items
    ]);
    setPending(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold">WhatsApp actions</h2>
        <p className="mt-1 text-sm text-slate-500">Messages open in WhatsApp. Sending remains manual.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {templates.map((template) => (
            <button key={template.id} type="button" onClick={() => openMessage(template)} className="rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold hover:border-neem hover:text-neem">
              {template.name}
            </button>
          ))}
        </div>
      </div>

      {pending ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">Mark “{pending.template.name}” as sent?</p>
          <p className="mt-1 text-sm text-amber-800">This records the message and moves the workflow to {pending.template.next_status} when connected to Supabase.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={markSent} className="rounded-md bg-neem px-3 py-2 text-sm font-semibold text-white">Yes, mark sent</button>
            <button type="button" onClick={() => setPending(null)} className="rounded-md border border-amber-300 px-3 py-2 text-sm font-semibold text-amber-900">Not yet</button>
          </div>
        </div>
      ) : null}

      <div>
        <h3 className="text-sm font-semibold uppercase text-slate-500">Message history</h3>
        <div className="mt-3 space-y-2">
          {logs.length ? logs.map((log) => (
            <div key={log.id} className="rounded-md bg-road p-3 text-sm">
              <div className="font-semibold">{log.message_type}</div>
              <div className="mt-1 text-slate-500">{new Date(log.sent_time).toLocaleString("en-IN")} · {log.sent_by}</div>
            </div>
          )) : <p className="text-sm text-slate-500">No WhatsApp messages marked sent yet.</p>}
        </div>
      </div>
    </div>
  );
}
