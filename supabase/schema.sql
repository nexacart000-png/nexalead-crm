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
  city text,
  source lead_source not null default 'Manual',
  service_needed text,
  pickup_city text not null,
  drop_city text not null,
  travel_date date not null,
  vehicle_type text,
  passenger_count integer not null default 1 check (passenger_count > 0),
  budget numeric(12,2) not null default 0,
  estimated_value numeric(12,2) not null default 0,
  notes text,
  status lead_status not null default 'New',
  priority lead_priority not null default 'Medium',
  next_followup_at timestamptz,
  assigned_staff uuid references public.users(id) on delete set null,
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
  body text not null,
  next_status lead_status,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  vehicle text not null,
  price numeric(12,2) not null,
  advance_amount numeric(12,2) not null default 0,
  inclusions text,
  exclusions text,
  valid_until date,
  status text not null default 'Draft',
  created_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid unique references public.leads(id) on delete set null,
  customer_name text not null,
  phone text not null unique,
  trip_history jsonb not null default '[]'::jsonb,
  budget_min numeric(12,2),
  budget_max numeric(12,2),
  preferred_vehicle text,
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
  user_id uuid references public.users(id) on delete set null,
  activity_type text not null,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_lead_change() returns trigger language plpgsql security definer as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    if new.next_followup_at is null then new.next_followup_at := now() + interval '1 hour'; end if;
  elsif old.status is distinct from new.status then
    new.last_contacted_at := case when new.status in ('Contacted','Follow-up','Hot','Quotation Sent','Converted') then now() else new.last_contacted_at end;
    if new.status = 'Contacted' then new.next_followup_at := now() + interval '3 hours'; end if;
    if new.status = 'Follow-up' then new.next_followup_at := now() + interval '24 hours'; end if;
    if new.status = 'Trip Completed' then new.next_followup_at := now(); end if;
  end if;
  return new;
end $$;
create trigger leads_before_write before insert or update on public.leads for each row execute function public.handle_lead_change();

create or replace function public.after_lead_change() returns trigger language plpgsql security definer as $$
begin
  insert into public.activities(lead_id, activity_type, message, metadata)
  values(new.id, 'lead_change', case when tg_op='INSERT' then 'Lead created' else 'Lead status changed to '||new.status end, jsonb_build_object('status',new.status));
  if tg_op='INSERT' then insert into public.followups(lead_id,due_at,reminder_type) values(new.id,new.next_followup_at,'New lead contact');
  elsif old.status is distinct from new.status and new.status='Contacted' then insert into public.followups(lead_id,due_at,reminder_type) values(new.id,new.next_followup_at,'3-hour follow-up');
  elsif old.status is distinct from new.status and new.status='Follow-up' then insert into public.followups(lead_id,due_at,reminder_type) values(new.id,new.next_followup_at,'24-hour urgent follow-up');
  elsif old.status is distinct from new.status and new.status='Converted' then
    insert into public.customers(lead_id,customer_name,phone,trip_history,budget_min,budget_max,preferred_vehicle)
    values(new.id,new.customer_name,new.phone,jsonb_build_array(jsonb_build_object('date',new.travel_date,'route',new.pickup_city||' to '||new.drop_city)),new.budget,new.budget,new.vehicle_type)
    on conflict(phone) do update set updated_at=now(), preferred_vehicle=excluded.preferred_vehicle;
  elsif old.status is distinct from new.status and new.status='Trip Completed' then
    insert into public.followups(lead_id,due_at,reminder_type) values(new.id,now(),'Request Google review');
  end if;
  return new;
end $$;
create trigger leads_after_write after insert or update of status on public.leads for each row execute function public.after_lead_change();

create index leads_status_idx on public.leads(status);
create index leads_source_idx on public.leads(source);
create index leads_phone_idx on public.leads(phone);
create index followups_due_idx on public.followups(due_at) where completed=false;

alter table public.users enable row level security;
alter table public.leads enable row level security;
alter table public.followups enable row level security;
alter table public.whatsapp_templates enable row level security;
alter table public.quotations enable row level security;
alter table public.customers enable row level security;
alter table public.activities enable row level security;

create policy "Admin reads own profile" on public.users for select to authenticated using (id=auth.uid());
create policy "Admin updates own profile" on public.users for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
do $$ declare t text; begin
  foreach t in array array['leads','followups','whatsapp_templates','quotations','customers','activities'] loop
    execute format('create policy "Admin full access" on public.%I for all to authenticated using (exists(select 1 from public.users where id=auth.uid() and role=''admin'')) with check (exists(select 1 from public.users where id=auth.uid() and role=''admin''))',t);
  end loop;
end $$;
