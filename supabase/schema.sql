-- NachbaRate database schema. Paste into Supabase > SQL Editor and run once.

create extension if not exists pgcrypto;

-- Moderators. Add yourself after first login:
--   insert into admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table if not exists buildings (
  id uuid primary key default gen_random_uuid(),
  osm_key text not null unique,
  address text not null check (char_length(address) <= 200),
  lat double precision not null check (lat between 52.3 and 52.7),
  lon double precision not null check (lon between 13.0 and 13.8),
  bezirk text,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('kiez', 'building')),
  kiez_id text,
  building_id uuid references buildings (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 40),
  ratings jsonb not null,
  text text not null check (char_length(text) between 30 and 3000),
  lived_from int check (lived_from between 1950 and 2100),
  lived_to int check (lived_to between 1950 and 2100),
  would_return boolean,
  verified boolean not null default false,
  status text not null default 'published' check (status in ('published', 'hidden')),
  reply text check (char_length(reply) <= 2000),
  created_at timestamptz not null default now(),
  check ((target_type = 'kiez' and kiez_id is not null and building_id is null)
      or (target_type = 'building' and building_id is not null and kiez_id is null)),
  -- server-side backstop for the client filter: no e-mail addresses / phone numbers
  check (text !~* '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[a-z]{2,}'),
  check (text !~ '(\+[0-9]{2}|(^|[^0-9])0)[0-9 /()-]{5,}[0-9]')
);

-- one review per person per Kiez / building
create unique index if not exists reviews_one_per_kiez on reviews (user_id, kiez_id) where kiez_id is not null;
create unique index if not exists reviews_one_per_building on reviews (user_id, building_id) where building_id is not null;
create index if not exists reviews_kiez on reviews (kiez_id);
create index if not exists reviews_building on reviews (building_id);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references reviews (id) on delete cascade,
  reason text not null check (reason in ('false_fact', 'personal_data', 'insult', 'not_tenant', 'spam', 'other')),
  details text not null check (char_length(details) between 10 and 3000),
  contact text not null check (char_length(contact) between 5 and 200),
  status text not null default 'open' check (status in ('open', 'kept', 'removed')),
  decision_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

-- Never expose who wrote a review: hide user_id from the public API.
revoke select on reviews from anon, authenticated;
grant select (id, target_type, kiez_id, building_id, author_name, ratings, text, lived_from, lived_to, would_return, verified, status, reply, created_at) on reviews to anon, authenticated;

alter table admins enable row level security;
alter table buildings enable row level security;
alter table reviews enable row level security;
alter table reports enable row level security;

create policy admins_self on admins for select using (user_id = auth.uid());

create policy buildings_read on buildings for select using (true);
create policy buildings_insert on buildings for insert to authenticated with check (created_by = auth.uid());

create policy reviews_read on reviews for select using (status = 'published' or is_admin());
create policy reviews_insert on reviews for insert to authenticated
  with check (user_id = auth.uid() and status = 'published' and verified = false and reply is null);
create policy reviews_admin_update on reviews for update using (is_admin()) with check (is_admin());
create policy reviews_admin_delete on reviews for delete using (is_admin());

-- Anyone (also without account) may report a review, as the DSA requires.
create policy reports_insert on reports for insert to anon, authenticated with check (status = 'open' and decision_note is null);
create policy reports_admin_read on reports for select using (is_admin());
create policy reports_admin_update on reports for update using (is_admin());

create or replace function decide_report(p_report_id uuid, p_remove boolean, p_note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  update reports set status = case when p_remove then 'removed' else 'kept' end,
                     decision_note = p_note, decided_at = now()
   where id = p_report_id;
  if p_remove then
    update reviews set status = 'hidden' where id = (select review_id from reports where id = p_report_id);
  end if;
end $$;
