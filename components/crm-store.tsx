"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { activityLogs as seedActivities, leads as seedLeads, messageTemplates as seedTemplates, previousCustomers as seedCustomers, quotes as seedQuotes } from "@/lib/mock-data";
import { ActivityLog, Lead, LeadStatus, MessageTemplate, PreviousCustomer, Quote } from "@/lib/types";

type Store = {
  ready: boolean;
  leads: Lead[];
  activities: ActivityLog[];
  quotes: Quote[];
  templates: MessageTemplate[];
  customers: PreviousCustomer[];
  notice: string;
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

const CrmContext = createContext<Store | null>(null);
const keys = { leads: "nexalead_leads", activities: "nexalead_activities", quotes: "nexalead_quotes", templates: "nexalead_templates", customers: "nexalead_customers" };

function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}

export function CrmProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  const [activities, setActivities] = useState<ActivityLog[]>(seedActivities);
  const [quotes, setQuotes] = useState<Quote[]>(seedQuotes);
  const [templates, setTemplates] = useState<MessageTemplate[]>(seedTemplates);
  const [customers, setCustomers] = useState<PreviousCustomer[]>(seedCustomers);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLeads(load(keys.leads, seedLeads)); setActivities(load(keys.activities, seedActivities));
    setQuotes(load(keys.quotes, seedQuotes)); setTemplates(load(keys.templates, seedTemplates));
    setCustomers(load(keys.customers, seedCustomers)); setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(keys.leads, JSON.stringify(leads)); }, [leads, ready]);
  useEffect(() => { if (ready) localStorage.setItem(keys.activities, JSON.stringify(activities)); }, [activities, ready]);
  useEffect(() => { if (ready) localStorage.setItem(keys.quotes, JSON.stringify(quotes)); }, [quotes, ready]);
  useEffect(() => { if (ready) localStorage.setItem(keys.templates, JSON.stringify(templates)); }, [templates, ready]);
  useEffect(() => { if (ready) localStorage.setItem(keys.customers, JSON.stringify(customers)); }, [customers, ready]);

  function log(lead: Lead, message: string) {
    setActivities((items) => [{ id: `AL-${Date.now()}`, lead_id: lead.id, customer_name: lead.customer_name, message, created_at: new Date().toISOString() }, ...items]);
  }
  function addLead(input: Omit<Lead, "id" | "created_at">) {
    const lead = { ...input, id: `LD-${Date.now()}`, created_at: new Date().toISOString() };
    setLeads((items) => [lead, ...items]); log(lead, "Lead created."); setNotice("Lead saved successfully."); return lead;
  }
  function updateLead(id: string, changes: Partial<Lead>) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...changes } : lead)); log(current, "Lead details updated."); setNotice("Lead updated successfully.");
  }
  function deleteLead(id: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    setLeads((items) => items.filter((lead) => lead.id !== id)); setQuotes((items) => items.filter((quote) => quote.lead_id !== id)); log(current, "Lead deleted."); setNotice("Lead deleted.");
  }
  function setLeadStatus(id: string, status: LeadStatus, lostReason?: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    const next: Partial<Lead> = { status, last_contacted_at: new Date().toISOString(), lost_reason: lostReason };
    if (status === "Contacted") next.next_followup_at = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
    if (status === "Follow-up") next.next_followup_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    if (status === "Trip Completed") next.next_followup_at = new Date().toISOString();
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, ...next } : lead)); log(current, `Status changed to ${status}.`);
    if (status === "Converted" && !customers.some((customer) => customer.phone === current.phone)) {
      setCustomers((items) => [{ id: `CU-${Date.now()}`, name: current.customer_name, phone: current.phone, customer_type: "Family", last_trip: current.travel_date, last_destination: current.destination, total_trips: 1, total_value: current.estimated_value, preferred_vehicle: current.vehicle_type, suggested_offer: `Offer a repeat ${current.destination} or similar trip.`, review_requested: false, review_submitted: false }, ...items]);
    }
    setNotice(`Lead marked ${status}.`);
  }
  function requestReview(id: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    const requestedAt = new Date().toISOString(); const followupAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, review_requested: true, review_request_date: requestedAt, review_followup_date: followupAt } : lead));
    setCustomers((items) => items.map((customer) => customer.phone === current.phone ? { ...customer, review_requested: true, review_request_date: requestedAt, review_followup_date: followupAt } : customer));
    log(current, "Google review request opened in WhatsApp."); setNotice("Review request recorded.");
  }
  function markReviewSubmitted(id: string, submitted: boolean, notes?: string) {
    const current = leads.find((lead) => lead.id === id); if (!current) return;
    setLeads((items) => items.map((lead) => lead.id === id ? { ...lead, review_submitted: submitted, review_notes: notes ?? lead.review_notes } : lead));
    setCustomers((items) => items.map((customer) => customer.phone === current.phone ? { ...customer, review_submitted: submitted, review_notes: notes ?? customer.review_notes } : customer));
    log(current, submitted ? "Google review marked submitted." : "Google review marked pending."); setNotice(submitted ? "Review marked received." : "Review marked pending.");
  }
  function addQuote(input: Omit<Quote, "id">) { setQuotes((items) => [{ ...input, id: `QT-${Date.now()}` }, ...items]); setLeadStatus(input.lead_id, "Quotation Sent"); setNotice("Quotation saved."); }
  function updateTemplate(id: string, body: string) { setTemplates((items) => items.map((item) => item.id === id ? { ...item, body } : item)); setNotice("Template saved."); }

  const value = { ready, leads, activities, quotes, templates, customers, notice, clearNotice: () => setNotice(""), addLead, updateLead, deleteLead, setLeadStatus, requestReview, markReviewSubmitted, addQuote, updateTemplate };
  return <CrmContext.Provider value={value}>{children}{notice ? <button onClick={() => setNotice("")} className="fixed bottom-5 right-5 z-50 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl">{notice}</button> : null}</CrmContext.Provider>;
}

export function useCrm() { const value = useContext(CrmContext); if (!value) throw new Error("useCrm must be used inside CrmProvider"); return value; }
