import { Lead, LeadStatus, MessageTemplate, Priority, Quote } from "./types";

const dayMs = 24 * 60 * 60 * 1000;

export function calculatePriority(lead: Pick<Lead, "travel_date" | "estimated_value" | "passenger_count">, today = new Date("2026-06-20T09:00:00")): Priority {
  const daysUntilTravel = Math.ceil((new Date(lead.travel_date).getTime() - today.getTime()) / dayMs);
  if (daysUntilTravel <= 3 || lead.estimated_value >= 45000) return "High";
  if (daysUntilTravel <= 7 || lead.passenger_count >= 16 || lead.estimated_value >= 30000) return "High";
  if (lead.estimated_value >= 10000) return "Medium";
  return "Low";
}

export function nextFollowup(status: LeadStatus, now = new Date()) {
  if (status === "Contacted") return new Date(now.getTime() + 3 * 60 * 60 * 1000);
  if (status === "Follow-up") return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return null;
}

export function automationSummary(lead: Lead) {
  const items = [`Priority calculated as ${calculatePriority(lead)}.`, `Lead source recorded as ${lead.source}.`];
  if (lead.status === "New") items.push("Contact this lead and schedule a 3-hour reply check.");
  if (lead.status === "Contacted") items.push("3-hour follow-up task is active.");
  if (lead.status === "Follow-up") items.push("Check whether the reminder is overdue or upcoming.");
  if (lead.status === "Hot") items.push("Prioritize quotation and conversion actions.");
  if (lead.status === "Converted") items.push("Customer and trip history are retained for future offers.");
  return items;
}

export function whatsappUrl(phone: string, message: string) {
  const normalized = phone.replace(/\D/g, "").replace(/^91/, "");
  return `https://wa.me/91${normalized}?text=${encodeURIComponent(message)}`;
}

export const googleReviewUrl = "https://share.google/nCyGqoo9VvllT4aW3";

export function reviewRequestMessage(customerName: string) {
  return `Hello ${customerName},

Thank you for travelling with us.

We hope you enjoyed your trip.

Please take 30 seconds to share your experience by leaving us a Google Review:

${googleReviewUrl}

Your feedback helps us improve and helps other travellers trust our service.

Thank you ❤️

- Team NexaLead CRM`;
}

export function fillTemplate(template: MessageTemplate | string, lead: Lead, reviewUrl = "https://g.page/r/your-business/review") {
  const body = typeof template === "string" ? template : template.body;
  return body
    .replaceAll("{{name}}", lead.customer_name)
    .replaceAll("{{service_type}}", lead.service_type)
    .replaceAll("{{pickup}}", lead.pickup_location)
    .replaceAll("{{drop}}", lead.destination)
    .replaceAll("{{vehicle}}", lead.vehicle_type)
    .replaceAll("{{budget}}", lead.budget.toLocaleString("en-IN"))
    .replaceAll("{{travel_date}}", new Date(lead.travel_date).toLocaleDateString("en-IN"))
    .replaceAll("{{passengers}}", String(lead.passenger_count))
    .replaceAll("{{google_review_link}}", reviewUrl);
}

export function quotationMessage(lead: Lead, quote: Quote) {
  return `Hello ${lead.customer_name} ji,

As discussed, quotation for your trip:

Vehicle: ${quote.vehicle_type}
Route: ${lead.pickup_location} to ${lead.destination}
Date: ${new Date(lead.travel_date).toLocaleDateString("en-IN")}
Passengers: ${lead.passenger_count}

Total fare: Rs ${quote.final_amount.toLocaleString("en-IN")}
Advance booking amount: Rs ${quote.advance_amount.toLocaleString("en-IN")}

Fare includes: ${quote.included_items}
Extra charges if any: ${quote.extra_items}

To confirm booking, please reply "Confirm".

Thank you.`;
}
