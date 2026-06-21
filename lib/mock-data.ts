import { ActivityLog, Booking, Driver, Followup, Lead, MessageLog, MessageTemplate, Payment, PreviousCustomer, Quote, Vehicle } from "./types";

export const leads: Lead[] = [
  { id: "LD-1201", customer_name: "Rohit Sharma", phone: "9876543210", whatsapp_number: "9876543210", city: "Jagadhri", source: "Justdial", trip_type: "Round trip", service_type: "Himachal family tour", pickup_location: "Jagadhri", destination: "Manali", travel_date: "2026-07-12", return_date: "2026-07-16", passenger_count: 11, vehicle_type: "12 seater Tempo Traveller", budget: 42000, status: "New", priority: "High", estimated_value: 48000, notes: "Family needs a clean vehicle and experienced hill driver.", next_followup_at: "2026-06-20T12:00:00", assigned_staff: "Admin", created_at: "2026-06-20T08:45:00" },
  { id: "LD-1202", customer_name: "Neha Arora", phone: "9811122233", whatsapp_number: "9811122233", city: "Yamunanagar", source: "Website", trip_type: "Round trip", service_type: "Wedding guest transfer", pickup_location: "Yamunanagar", destination: "Karnal", travel_date: "2026-07-02", return_date: "2026-07-03", passenger_count: 24, vehicle_type: "26 seater Tempo Traveller", budget: 30000, status: "Follow-up", priority: "High", estimated_value: 34000, notes: "Two pickup points and invoice required.", next_followup_at: "2026-06-20T15:30:00", assigned_staff: "Admin", created_at: "2026-06-20T09:20:00", last_contacted_at: "2026-06-20T09:30:00" },
  { id: "LD-1203", customer_name: "Amit Bansal", phone: "9898989898", whatsapp_number: "9898989898", city: "Jagadhri", source: "Referral", trip_type: "One-way", service_type: "Airport transfer", pickup_location: "Jagadhri", destination: "Delhi Airport", travel_date: "2026-06-26", passenger_count: 4, vehicle_type: "Sedan taxi", budget: 6500, status: "Hot", priority: "High", estimated_value: 7500, notes: "Early morning drop with luggage.", assigned_staff: "Admin", created_at: "2026-06-19T10:05:00" },
  { id: "LD-1204", customer_name: "Priya Mehta", phone: "9777711110", whatsapp_number: "9777711110", city: "Yamunanagar", source: "WhatsApp", trip_type: "Round trip", service_type: "Haridwar trip", pickup_location: "Yamunanagar", destination: "Haridwar", travel_date: "2026-06-29", return_date: "2026-06-30", passenger_count: 7, vehicle_type: "9 seater Tempo Traveller", budget: 18000, status: "Converted", priority: "High", estimated_value: 20500, notes: "Advance paid. Temple stops requested.", assigned_staff: "Admin", created_at: "2026-06-15T09:45:00", last_contacted_at: "2026-06-18T14:00:00" },
  { id: "LD-1205", customer_name: "Sandeep Kumar", phone: "9000012345", whatsapp_number: "9000012345", city: "Yamunanagar", source: "Manual", trip_type: "One-way", service_type: "Corporate transfer", pickup_location: "Yamunanagar", destination: "Chandigarh", travel_date: "2026-07-05", passenger_count: 16, vehicle_type: "17 seater Tempo Traveller", budget: 22000, status: "Quotation Sent", priority: "High", estimated_value: 26000, notes: "GST invoice and punctual reporting required.", next_followup_at: "2026-06-21T10:00:00", assigned_staff: "Admin", created_at: "2026-06-19T11:15:00", last_contacted_at: "2026-06-19T16:40:00" },
  { id: "LD-1206", customer_name: "Kunal Gupta", phone: "9888812345", whatsapp_number: "9888812345", city: "Jagadhri", source: "Website", trip_type: "Round trip", service_type: "Shimla family tour", pickup_location: "Jagadhri", destination: "Shimla", travel_date: "2026-06-17", return_date: "2026-06-19", passenger_count: 9, vehicle_type: "12 seater Tempo Traveller", budget: 35000, status: "Lost", priority: "Medium", estimated_value: 36500, notes: "Customer chose another operator.", assigned_staff: "Admin", created_at: "2026-06-10T12:00:00", lost_reason: "Price" }
];

export const followups: Followup[] = [
  { id: "FU-21", lead_id: "LD-1201", customer_name: "Rohit Sharma", phone: "9876543210", due_at: "2026-06-20T12:00:00", reason: "New lead first contact", priority: "High", completed: false },
  { id: "FU-22", lead_id: "LD-1202", customer_name: "Neha Arora", phone: "9811122233", due_at: "2026-06-20T15:30:00", reason: "3-hour response check", priority: "High", completed: false },
  { id: "FU-23", lead_id: "LD-1205", customer_name: "Sandeep Kumar", phone: "9000012345", due_at: "2026-06-21T10:00:00", reason: "Quotation follow-up", priority: "High", completed: false }
];

export const quotes: Quote[] = [
  { id: "QT-91", lead_id: "LD-1203", vehicle_type: "Sedan taxi", trip_type: "One-way", base_price: 6500, included_items: "Driver allowance and fuel", extra_items: "Toll and parking", advance_amount: 1500, final_amount: 7500, valid_until: "2026-06-22", status: "Draft" },
  { id: "QT-92", lead_id: "LD-1205", vehicle_type: "17 seater Tempo Traveller", trip_type: "One-way", base_price: 23000, included_items: "Fuel and driver allowance", extra_items: "Parking as actual", advance_amount: 7000, final_amount: 26000, valid_until: "2026-06-22", status: "Sent", sent_at: "2026-06-19T16:40:00" }
];

export const messageLogs: MessageLog[] = [
  { id: "MSG-1", lead_id: "LD-1202", message_type: "First response", message_text: "Enquiry acknowledged.", sent_time: "2026-06-20T09:30:00", sent_by: "Admin" }
];

export const previousCustomers: PreviousCustomer[] = [
  { id: "CU-01", name: "Priya Mehta", phone: "9777711110", customer_type: "Family", last_trip: "2026-06-29", last_destination: "Haridwar", total_trips: 2, total_value: 39000, preferred_vehicle: "9 seater Tempo Traveller", suggested_offer: "Send a family pilgrimage offer." },
  { id: "CU-02", name: "Rakesh Industries", phone: "9812345678", customer_type: "Corporate", last_trip: "2026-04-12", last_destination: "Chandigarh", total_trips: 6, total_value: 138000, preferred_vehicle: "17 seater Tempo Traveller", suggested_offer: "Offer a monthly corporate transfer rate." }
];

export const activityLogs: ActivityLog[] = [
  { id: "AL-1", lead_id: "LD-1201", customer_name: "Rohit Sharma", message: "New lead received from Justdial.", created_at: "2026-06-20T08:45:00" },
  { id: "AL-2", lead_id: "LD-1202", customer_name: "Neha Arora", message: "Marked contacted and follow-up created.", created_at: "2026-06-20T09:30:00" }
];

export const messageTemplates: MessageTemplate[] = [
  { id: "MT-1", name: "First response", intent: "Acknowledge new enquiry", next_status: "Contacted", body: "Hello {{name}}, thank you for your enquiry for {{pickup}} to {{drop}}. We will share the best option shortly." },
  { id: "MT-2", name: "Price quotation", intent: "Share price", next_status: "Quotation Sent", body: "Hello {{name}}, the estimated fare for {{pickup}} to {{drop}} by {{vehicle}} is Rs {{budget}}. Please reply to confirm." },
  { id: "MT-3", name: "Follow-up after 3 hours", intent: "Check response", next_status: "Follow-up", body: "Hello {{name}}, checking whether your {{drop}} travel plan is still active. We can reserve the best vehicle for you." },
  { id: "MT-4", name: "Follow-up after 24 hours", intent: "Urgent reminder", next_status: "Follow-up", body: "Hello {{name}}, this is a final soft follow-up for your travel enquiry. Reply whenever convenient and we will help." },
  { id: "MT-5", name: "Payment reminder", intent: "Collect payment", body: "Hello {{name}}, a friendly reminder that the booking payment is pending. Please share confirmation after payment." },
  { id: "MT-6", name: "Trip confirmation", intent: "Confirm trip", next_status: "Converted", body: "Hello {{name}}, your {{pickup}} to {{drop}} trip on {{travel_date}} is confirmed. Driver details will be shared before pickup." },
  { id: "MT-7", name: "Review request", intent: "Request feedback", body: "Hello {{name}}, thank you for travelling with us. Please share your review here: {{google_review_link}}" },
  { id: "MT-8", name: "Lost lead reactivation", intent: "Reconnect", body: "Hello {{name}}, do you have a new travel requirement? We would be happy to share a fresh offer." }
];

export const bookings: Booking[] = [{ id: "BK-601", lead_id: "LD-1204", customer_name: "Priya Mehta", route: "Yamunanagar to Haridwar", vehicle_type: "9 seater Tempo Traveller", driver_name: "Rajesh Saini", pickup_time: "05:30 AM", trip_date: "2026-06-29", amount: 20500, advance_paid: 7000, payment_status: "Advance Paid", trip_status: "Upcoming" }];
export const vehicles: Vehicle[] = [{ id: "VH-01", name: "Traveller Deluxe", type: "12 seater Tempo Traveller", seats: 12, registration: "HR02AB4581", status: "Available", next_service: "2026-07-10" }];
export const drivers: Driver[] = [{ id: "DR-01", name: "Rajesh Saini", phone: "9888800001", assigned_vehicle: "Traveller Deluxe", status: "Available", rating: 4.8 }];
export const payments: Payment[] = [{ id: "PY-01", booking_id: "BK-601", customer_name: "Priya Mehta", total_amount: 20500, paid_amount: 7000, due_date: "2026-06-28", status: "Partial" }];
