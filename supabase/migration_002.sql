-- NachbaRate migration 002: Germany + Poland + Czech Republic, DSA/GDPR features.
-- Run once in Supabase > SQL Editor on a database that already has schema.sql applied.
-- Safe to run again.

-- 1) Buildings anywhere in DE / PL / CZ ------------------------------------------
alter table buildings drop constraint if exists buildings_lat_check;
alter table buildings drop constraint if exists buildings_lon_check;
alter table buildings add constraint buildings_lat_check check (lat between 45 and 56);
alter table buildings add constraint buildings_lon_check check (lon between 5 and 25);
alter table buildings add column if not exists city text;
alter table buildings add column if not exists country text;
alter table buildings add column if not exists area_id text;

-- 2) Neighbourhoods (Stadtteile / dzielnice / čtvrti), created on first review ---------
create table if not exists areas (
  id text primary key check (char_length(id) <= 160),
  name text not null check (char_length(name) <= 120),
  city text not null check (char_length(city) <= 120),
  country text not null check (country in ('DE', 'PL', 'CZ')),
  lat double precision not null check (lat between 45 and 56),
  lon double precision not null check (lon between 5 and 25),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table areas enable row level security;
drop policy if exists areas_read on areas;
create policy areas_read on areas for select using (true);
drop policy if exists areas_insert on areas;
create policy areas_insert on areas for insert to authenticated with check (created_by = auth.uid());

-- 3) Moderation reason, visible only to the author (DSA Art. 17) --------------------
alter table reviews add column if not exists moderation_note text;

-- 4) Notices: name of the notifier and good-faith statement (DSA Art. 16(2)) --------
alter table reports add column if not exists reporter_name text;
alter table reports add column if not exists good_faith boolean not null default false;

create or replace function decide_report(p_report_id uuid, p_remove boolean, p_note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  update reports set status = case when p_remove then 'removed' else 'kept' end,
                     decision_note = p_note, decided_at = now()
   where id = p_report_id;
  if p_remove then
    update reviews set status = 'hidden', moderation_note = p_note
     where id = (select review_id from reports where id = p_report_id);
  end if;
end $$;

-- Admin: hide/show a review with a reason that the author can see.
create or replace function moderate_review(p_id uuid, p_status text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  update reviews set status = p_status, moderation_note = nullif(p_note, '') where id = p_id;
end $$;

-- 5) The user's own data (GDPR Art. 15, 17, 20) ------------------------------------
create or replace function my_reviews()
returns table (id uuid, target_type text, kiez_id text, building_id uuid, author_name text, ratings jsonb, text text,
               lived_from int, lived_to int, would_return boolean, verified boolean, status text, reply text,
               moderation_note text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, target_type, kiez_id, building_id, author_name, ratings, text, lived_from, lived_to, would_return,
         verified, status, reply, moderation_note, created_at
    from reviews where user_id = auth.uid() order by created_at desc;
$$;

create or replace function delete_my_review(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from reviews where id = p_id and user_id = auth.uid();
$$;

create or replace function delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid(); -- reviews are removed by ON DELETE CASCADE
end $$;

revoke execute on function my_reviews() from anon;
revoke execute on function delete_my_review(uuid) from anon;
revoke execute on function delete_my_account() from anon;
