"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { activityLogs as seedActivities, leads as seedLeads, messageTemplates as seedTemplates, previousCustomers as seedCustomers, quotes as seedQuotes } from "@/lib/mock-data";
import { ActivityLog, Lead, LeadStatus, MessageTemplate, PreviousCustomer, Quote } from "@/lib/types";

type Store = {
  ready: boolean;
  connected: boolean;
  leads: Lead[];
  activities: ActivityLog[];
  quotes: Quote[];
  templates: MessageTemplate[];
  customers: PreviousCustomer[];
  notice: string;
  refresh: () => Promise<void>;
  clearNotice: () => void;
  addLead: (lead: Omit<Lead, "id" | "created_at">) => Lead;
  updateLead: (id: string, changes: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  setLeadStatus: (id: string, status: LeadStatus, lostReason?: string) => void;
  requestReview: (id: string) => void;
  markReviewSubmitted: (id: string, submitted: boolean, notes?: string) => void;
  addQuote: (quote: Omit<Quote, "id">) => void;
  updateTemplate: (id: string, body: string) => void;
};

type RemoteSnapshot = {
  connected: true;
  leads: Lead[];
  activities: ActivityLog[];
  quotations: Quote[];
  whatsapp_templates: MessageTemplate[];
  customers: PreviousCustomer[];
};

const CrmContext = createContext<Store | null>(null);
const keys = { leads: "nexalead_leads", activities: "nexalead_activities", quotes: "nexalead_quotes", templates: "nexalead_templates", customers: "nexalead_customers" };

function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}

export function CrmProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [connected, setConnected] = useState(false);
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  const [activities, setActivities] = useState<ActivityLog[]>(seedActivities);
  const [quotes, setQuotes] = useState<Quote[]>(seedQuotes);
  const [templates, setTemplates] = useState<MessageTemplate[]>(seedTemplates);
  const [customers, setCustomers] = useState<PreviousCustomer[]>(seedCustomers);
  const [notice, setNotice] = useState("");

  const applySnapshot = useCallback((snapshot: RemoteSnapshot) => {
    setLeads(snapshot.leads || []);
    setActivities(snapshot.activities || []);
    setQuotes(snapshot.quotations || []);
    setTemplates(snapshot.whatsapp_templates?.length ? snapshot.whatsapp_templates : seedTemplates);
    setCustomers(snapshot.customers || []);
  }, []);

  const refreshRemote = useCallback(async () => {
    const response = await fetch("/api/crm", { cache: "no-store" });
    if (!response.ok) throw new Error("Remote CRM unavailable");
    const snapshot = await response.json() as RemoteSnapshot;
    applySnapshot(snapshot);
    setConnected(true);
  }, [applySnapshot]);

  useEffect(() => {
    setLeads(load(keys.leads, seedLeads));
    setActivities(load(keys.activities, seedActivities));
    setQuotes(load(keys.quotes, seedQuotes));
    setTemplates(load(keys.templates, seedTemplates));
    setCustomers(load(keys.customers, seedCustomers));
    refreshRemote().catch(() => setConnected(false)).finally(() => setReady(true));
  }, [refreshRemote]);

  useEffect(() => {
    if (!connected) return;
    const timer = window.setInterval(() => { refreshRemote().catch(() => undefined); }, 10000);
    return () => window.clearInterval(timer);
  }, [connected, refreshRemote]);

  useEffect(() => { if (ready && !connected) localStorage.setItem(keys.leads, JSON.stringify(leads)); }, [leads, ready, connected]);
  useEffect(() => { if (ready && !connected) localStorage.setItem(keys.activities, JSON.stringify(activities)); }, [activities, ready, connected]);
  useEffect(() => { if (ready && !connected) localStorage.setItem(keys.quotes, JSON.stringify(quotes)); }, [quotes, ready, connected]);
  useEffect(() => { if (ready && !connected) localStorage.setItem(keys.templates, JSON.stringify(templates)); }, [templates, ready, connected]);
  useEffect(() => { if (ready && !connected) localStorage.setItem(keys.customers, JSON.stringify(customers)); }, [customers, ready, connected]);

  function persist(method: "POST" | "PATCH" | "DELETE", resource: string, data?: object, id?: string) {
    if (!connected) return;
    void fetch("/api/crm", {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resource, data, id }),
    }).then(async (response) => {
      if (!response.ok) throw new Error((await response.json()).error || "Database update failed");
      await refreshRemote();
    }).catch(() => setNotice("The database update failed. Your screen still shows the local change."));
  }

  function log(lead: Lead, message: string) {
    const activity = { id: crypto.randomUUID(), lead_id: lead.id, customer_name: lead.customer_name, message, activity_type: "crm_action", created_at: new Date().toISOString() };
    setActivities((items) => [activity, ...items]);
    persist("POST", "activities", activity);
  }

  function addLead(input: Omit<Lead, "id" | "created_at">) {
    const lead = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    setLeads((items) => [lead, ...items]);
    persist("POST", "leads", lead);
    log(lead, "Lead created.");
    setNotice("Lead saved successfully.");
    return lead;
  }

  function updateLead(id: string, changes: Partial<Lead>) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
    persist("PATCH", "leads", changes, id);
    log(current, "Lead details updated.");
    setNotice("Lead updated successfully.");
  }

  function deleteLead(id: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    setLeads((items) => items.filter((lead) => lead.id !== id));
    setQuotes((items) => items.filter((quote) => quote.lead_id !== id));
    persist("DELETE", "leads", undefined, id);
    setNotice("Lead deleted.");
  }

  function setLeadStatus(id: string, status: LeadStatus, lostReason?: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    const next: Partial<Lead> = { status, last_contacted_at: new Date().toISOString(), lost_reason: lostReason };
    if (status === "Contacted") next.next_followup_at = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
    if (status === "Follow-up") next.next_followup_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    if (status === "Trip Completed") next.next_followup_at = new Date().toISOString();
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...next } : lead));
    persist("PATCH", "leads", next, id);
    log(current, `Status changed to ${status}.`);
    if (status === "Converted" && !customers.some((customer) => customer.phone === current.phone)) {
      setCustomers((items) => [{ id: crypto.randomUUID(), name: current.customer_name, phone: current.phone, customer_type: "Family", last_trip: current.travel_date, last_destination: current.destination, total_trips: 1, total_value: current.estimated_value, preferred_vehicle: current.vehicle_type, suggested_offer: `Offer a repeat ${current.destination} or similar trip.`, review_requested: false, review_submitted: false }, ...items]);
    }
    setNotice(`Lead marked ${status}.`);
  }

  function requestReview(id: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    const requestedAt = new Date().toISOString();
    const followupAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const changes = { review_requested: true, review_request_date: requestedAt, review_followup_date: followupAt };
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
    persist("PATCH", "leads", changes, id);
    const customer = customers.find((item) => item.phone === current.phone);
    setCustomers((items) => items.map((item) => item.phone === current.phone ? { ...item, ...changes } : item));
    if (customer) persist("PATCH", "customers", changes, customer.id);
    log(current, "Google review request opened in WhatsApp.");
    setNotice("Review request recorded.");
  }

  function markReviewSubmitted(id: string, submitted: boolean, notes?: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    const changes = { review_submitted: submitted, review_notes: notes ?? current.review_notes };
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
    persist("PATCH", "leads", changes, id);
    const customer = customers.find((item) => item.phone === current.phone);
    setCustomers((items) => items.map((item) => item.phone === current.phone ? { ...item, ...changes } : item));
    if (customer) persist("PATCH", "customers", changes, customer.id);
    log(current, submitted ? "Google review marked submitted." : "Google review marked pending.");
    setNotice(submitted ? "Review marked received." : "Review marked pending.");
  }

  function addQuote(input: Omit<Quote, "id">) {
    const quote = { ...input, id: crypto.randomUUID() };
    setQuotes((items) => [quote, ...items]);
    persist("POST", "quotations", quote);
    setLeadStatus(input.lead_id, "Quotation Sent");
    setNotice("Quotation saved.");
  }

  function updateTemplate(id: string, body: string) {
    setTemplates((items) => items.map((item) => item.id === id ? { ...item, body } : item));
    persist("PATCH", "whatsapp_templates", { body }, id);
    setNotice("Template saved.");
  }

  const value = { ready, connected, leads, activities, quotes, templates, customers, notice, refresh: refreshRemote, clearNotice: () => setNotice(""), addLead, updateLead, deleteLead, setLeadStatus, requestReview, markReviewSubmitted, addQuote, updateTemplate };
  return <CrmContext.Provider value={value}>{children}{notice ? <button onClick={() => setNotice("")} className="fixed bottom-5 right-5 z-50 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl">{notice}</button> : null}</CrmContext.Provider>;
}

export function useCrm() { const value = useContext(CrmContext); if (!value) throw new Error("useCrm must be used inside CrmProvider"); return value; }
