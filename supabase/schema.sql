create extension if not exists pgcrypto;

create type lead_status as enum ('New','Contacted','Follow-up','Hot','Quotation Sent','Converted','Trip Completed','Lost');
create type lead_priority as enum ('Low','Medium','High');
create type lead_source as enum ('Website','Justdial','WhatsApp','Referral','Manual');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  whatsapp_number text not null check (whatsapp_number ~ '^[6-9][0-9]{9}$'),
  city text not null default '',
  source lead_source not null default 'Manual',
  trip_type text not null default 'One-way' check (trip_type in ('One-way','Round trip','Local')),
  service_type text not null default 'Travel enquiry',
  pickup_location text not null,
  destination text not null,
  travel_date date not null,
  return_date date,
  vehicle_type text not null default 'To be confirmed',
  passenger_count integer not null default 1 check (passenger_count > 0),
  budget numeric(12,2) not null default 0 check (budget >= 0),
  estimated_value numeric(12,2) not null default 0 check (estimated_value >= 0),
  notes text not null default '',
  status lead_status not null default 'New',
  priority lead_priority not null default 'Medium',
  next_followup_at timestamptz,
  assigned_staff text not null default 'Admin',
  last_contacted_at timestamptz,
  lost_reason text,
  review_requested boolean not null default false,
  review_request_date timestamptz,
  review_followup_date timestamptz,
  review_submitted boolean not null default false,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.followups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  due_at timestamptz not null,
  reminder_type text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.whatsapp_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  intent text not null,
  body text not null,
  next_status lead_status,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  vehicle_type text not null,
  trip_type text not null check (trip_type in ('One-way','Round trip','Local')),
  total_km numeric(10,2),
  base_price numeric(12,2) not null default 0,
  included_items text not null default '',
  extra_items text not null default '',
  advance_amount numeric(12,2) not null default 0,
  final_amount numeric(12,2) not null check (final_amount >= 0),
  valid_until date not null,
  status text not null default 'Draft' check (status in ('Draft','Sent','Accepted','Expired')),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid unique references public.leads(id) on delete set null,
  name text not null,
  phone text not null unique,
  customer_type text not null default 'Family' check (customer_type in ('Family','Corporate','Wedding','Airport')),
  last_trip date not null,
  last_destination text not null,
  total_trips integer not null default 1,
  total_value numeric(12,2) not null default 0,
  preferred_vehicle text not null default '',
  suggested_offer text not null default '',
  review_requested boolean not null default false,
  review_request_date timestamptz,
  review_followup_date timestamptz,
  review_submitted boolean not null default false,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete cascade,
  customer_name text not null,
  activity_type text not null default 'crm_action',
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_lead_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' and new.next_followup_at is null then
    new.next_followup_at := now() + interval '1 hour';
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    new.last_contacted_at := case when new.status in ('Contacted','Follow-up','Hot','Quotation Sent','Converted') then now() else new.last_contacted_at end;
    if new.status = 'Contacted' then new.next_followup_at := now() + interval '3 hours'; end if;
    if new.status = 'Follow-up' then new.next_followup_at := now() + interval '24 hours'; end if;
    if new.status = 'Trip Completed' then new.next_followup_at := now(); end if;
  end if;
  return new;
end $$;

create trigger leads_before_write before insert or update on public.leads
for each row execute function public.handle_lead_change();

create or replace function public.after_lead_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.activities(lead_id, customer_name, activity_type, message, metadata)
  values(new.id, new.customer_name, 'lead_change', case when tg_op = 'INSERT' then 'Lead created' else 'Lead status changed to ' || new.status end, jsonb_build_object('status', new.status));

  if tg_op = 'INSERT' then
    insert into public.followups(lead_id, due_at, reminder_type) values(new.id, new.next_followup_at, 'New lead contact');
  elsif old.status is distinct from new.status and new.status = 'Contacted' then
    insert into public.followups(lead_id, due_at, reminder_type) values(new.id, new.next_followup_at, '3-hour follow-up');
  elsif old.status is distinct from new.status and new.status = 'Follow-up' then
    insert into public.followups(lead_id, due_at, reminder_type) values(new.id, new.next_followup_at, '24-hour urgent follow-up');
  elsif old.status is distinct from new.status and new.status = 'Converted' then
    insert into public.customers(lead_id, name, phone, last_trip, last_destination, total_trips, total_value, preferred_vehicle, suggested_offer)
    values(new.id, new.customer_name, new.phone, new.travel_date, new.destination, 1, new.estimated_value, new.vehicle_type, 'Offer a repeat ' || new.destination || ' or similar trip.')
    on conflict(phone) do update set
      lead_id = excluded.lead_id,
      last_trip = excluded.last_trip,
      last_destination = excluded.last_destination,
      total_trips = public.customers.total_trips + 1,
      total_value = public.customers.total_value + excluded.total_value,
      preferred_vehicle = excluded.preferred_vehicle,
      suggested_offer = excluded.suggested_offer,
      updated_at = now();
  elsif old.status is distinct from new.status and new.status = 'Trip Completed' then
    insert into public.followups(lead_id, due_at, reminder_type) values(new.id, now(), 'Request Google review');
  end if;
  return new;
end $$;

create trigger leads_after_write after insert or update of status on public.leads
for each row execute function public.after_lead_change();

create index leads_status_idx on public.leads(status);
create index leads_source_idx on public.leads(source);
create index leads_phone_idx on public.leads(phone);
create index leads_followup_idx on public.leads(next_followup_at) where status not in ('Converted','Lost');
create index followups_due_idx on public.followups(due_at) where completed = false;
create index activities_lead_created_idx on public.activities(lead_id, created_at desc);

insert into public.whatsapp_templates(name, intent, next_status, body) values
  ('First response','Acknowledge new enquiry','Contacted','Hello {{name}}, thank you for your enquiry for {{pickup}} to {{drop}}. We will share the best option shortly.'),
  ('Price quotation','Share price','Quotation Sent','Hello {{name}}, the estimated fare for {{pickup}} to {{drop}} by {{vehicle}} is Rs {{budget}}. Please reply to confirm.'),
  ('Follow-up after 3 hours','Check response','Follow-up','Hello {{name}}, checking whether your {{drop}} travel plan is still active. We can reserve the best vehicle for you.'),
  ('Follow-up after 24 hours','Urgent reminder','Follow-up','Hello {{name}}, this is a final soft follow-up for your travel enquiry. Reply whenever convenient and we will help.'),
  ('Payment reminder','Collect payment',null,'Hello {{name}}, a friendly reminder that the booking payment is pending. Please share confirmation after payment.'),
  ('Trip confirmation','Confirm trip','Converted','Hello {{name}}, your {{pickup}} to {{drop}} trip on {{travel_date}} is confirmed. Driver details will be shared before pickup.'),
  ('Review request','Request feedback',null,'Hello {{name}}, thank you for travelling with us. Please share your review here: {{google_review_link}}'),
  ('Lost lead reactivation','Reconnect',null,'Hello {{name}}, do you have a new travel requirement? We would be happy to share a fresh offer.');

alter table public.users enable row level security;
alter table public.leads enable row level security;
alter table public.followups enable row level security;
alter table public.whatsapp_templates enable row level security;
alter table public.quotations enable row level security;
alter table public.customers enable row level security;
alter table public.activities enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
