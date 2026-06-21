export type LeadStatus =
  | "New"
  | "Contacted"
  | "Follow-up"
  | "Hot"
  | "Quotation Sent"
  | "Converted"
  | "Trip Completed"
  | "Lost";

export type Priority = "Low" | "Medium" | "High";
export type LeadSource = "Website" | "Justdial" | "WhatsApp" | "Referral" | "Manual";

export type Lead = {
  id: string;
  customer_name: string;
  phone: string;
  whatsapp_number: string;
  city: string;
  source: LeadSource;
  trip_type: "One-way" | "Round trip" | "Local";
  service_type: string;
  pickup_location: string;
  destination: string;
  travel_date: string;
  return_date?: string;
  passenger_count: number;
  vehicle_type: string;
  budget: number;
  status: LeadStatus;
  priority: Priority;
  estimated_value: number;
  notes: string;
  next_followup_at?: string;
  assigned_staff: string;
  created_at: string;
  last_contacted_at?: string;
  lost_reason?: string;
  review_requested?: boolean;
  review_request_date?: string;
  review_followup_date?: string;
  review_submitted?: boolean;
  review_notes?: string;
};

export type Followup = {
  id: string;
  lead_id: string;
  customer_name: string;
  phone: string;
  due_at: string;
  reason: string;
  priority: Priority;
  completed: boolean;
};

export type Quote = {
  id: string;
  lead_id: string;
  vehicle_type: string;
  trip_type: Lead["trip_type"];
  total_km?: number;
  base_price: number;
  included_items: string;
  extra_items: string;
  advance_amount: number;
  final_amount: number;
  valid_until: string;
  status: "Draft" | "Sent" | "Accepted" | "Expired";
  sent_at?: string;
};

export type MessageLog = {
  id: string;
  lead_id: string;
  message_type: string;
  message_text: string;
  sent_time: string;
  sent_by: string;
};

export type Booking = {
  id: string;
  lead_id: string;
  customer_name: string;
  route: string;
  vehicle_type: string;
  driver_name: string;
  pickup_time: string;
  trip_date: string;
  amount: number;
  advance_paid: number;
  payment_status: "Advance Paid" | "Pending" | "Paid";
  trip_status: "Upcoming" | "In Progress" | "Completed";
};

export type Vehicle = {
  id: string;
  name: string;
  type: string;
  seats: number;
  registration: string;
  status: "Available" | "Booked" | "Service";
  next_service: string;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  assigned_vehicle: string;
  status: "Available" | "On Trip" | "Off Duty";
  rating: number;
};

export type Payment = {
  id: string;
  booking_id: string;
  customer_name: string;
  total_amount: number;
  paid_amount: number;
  due_date: string;
  status: "Pending" | "Partial" | "Paid";
};

export type ActivityLog = {
  id: string;
  lead_id: string;
  customer_name: string;
  message: string;
  created_at: string;
};

export type MessageTemplate = {
  id: string;
  name: string;
  intent: string;
  next_status?: LeadStatus;
  body: string;
};

export type PreviousCustomer = {
  id: string;
  name: string;
  phone: string;
  customer_type: "Family" | "Corporate" | "Wedding" | "Airport";
  last_trip: string;
  last_destination: string;
  total_trips: number;
  total_value: number;
  preferred_vehicle: string;
  suggested_offer: string;
  review_requested?: boolean;
  review_request_date?: string;
  review_followup_date?: string;
  review_submitted?: boolean;
  review_notes?: string;
};
