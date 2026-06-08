-- NagriBaan Database Schema

create extension if not exists "uuid-ossp";
create extension if not exists postgis;

-- Reports table
create table reports (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  description text not null,
  category    text not null check (category in ('infrastructure','safety','utilities','environment','transport')),
  status      text not null default 'pending' check (status in ('pending','verified','in_progress','resolved')),
  priority    text not null default 'medium' check (priority in ('low','medium','high','emergency')),
  lat         double precision not null,
  lng         double precision not null,
  location    geography(point,4326) generated always as (st_point(lng, lat)::geography) stored,
  address     text,
  photo_url   text,
  verified_count integer default 0,
  is_anonymous   boolean default false,
  user_id     uuid references auth.users(id) on delete set null,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Verifications (crowdsourced)
create table verifications (
  id         uuid primary key default uuid_generate_v4(),
  report_id  uuid references reports(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  unique(report_id, user_id)
);

-- Emergency alerts
create table emergency_alerts (
  id          uuid primary key default uuid_generate_v4(),
  type        text not null,
  lat         double precision not null,
  lng         double precision not null,
  description text,
  status      text default 'active' check (status in ('active','responded','resolved')),
  user_id     uuid references auth.users(id) on delete set null,
  created_at  timestamptz default now()
);

-- Authority notes on reports
create table report_notes (
  id         uuid primary key default uuid_generate_v4(),
  report_id  uuid references reports(id) on delete cascade,
  author_id  uuid references auth.users(id) on delete cascade,
  note       text not null,
  created_at timestamptz default now()
);

-- Trigger: auto-update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger reports_updated_at
  before update on reports
  for each row execute function set_updated_at();

-- Trigger: increment verified_count when verification added
create or replace function increment_verified_count()
returns trigger as $$
begin
  update reports set verified_count = verified_count + 1 where id = new.report_id;
  return new;
end;
$$ language plpgsql;

create trigger on_verification_insert
  after insert on verifications
  for each row execute function increment_verified_count();

-- RLS policies
alter table reports enable row level security;
alter table verifications enable row level security;
alter table emergency_alerts enable row level security;
alter table report_notes enable row level security;

-- Public can read all reports
create policy "reports_public_read" on reports for select using (true);

-- Authenticated users can insert reports
create policy "reports_auth_insert" on reports for insert
  with check (auth.uid() is not null or is_anonymous = true);

-- Only report owner or admin can update
create policy "reports_owner_update" on reports for update
  using (auth.uid() = user_id or auth.jwt() ->> 'role' = 'admin');

-- Verifications
create policy "verifications_public_read" on verifications for select using (true);
create policy "verifications_auth_insert" on verifications for insert
  with check (auth.uid() is not null);

-- Emergency alerts: anyone can insert, admins can update
create policy "emergency_public_insert" on emergency_alerts for insert
  with check (true);
create policy "emergency_public_read" on emergency_alerts for select using (true);

-- Indexes
create index reports_location_idx on reports using gist(location);
create index reports_status_idx on reports(status);
create index reports_category_idx on reports(category);
create index reports_priority_idx on reports(priority);
create index reports_created_at_idx on reports(created_at desc);

-- Realtime
alter publication supabase_realtime add table reports;
alter publication supabase_realtime add table emergency_alerts;
