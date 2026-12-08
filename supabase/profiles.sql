-- ukpoliticshub reader profiles. Run once in the Supabase SQL editor.
--
-- One row per account. Row-level security means a signed-in reader can read
-- and change only their own row, and nobody signed out can read any.
--
-- Who the reader would vote for is special category data under UK GDPR, so
-- it is only kept with explicit consent: the check refuses a vote without the
-- time that consent was given.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  seat_slug text,
  seat_name text,
  issues text[] not null default '{}',
  vote text,
  vote_consent_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint vote_needs_consent check (vote is null or vote_consent_at is not null),
  constraint at_most_three_issues check (cardinality(issues) <= 3)
);

alter table public.profiles enable row level security;

create policy "Readers read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Readers create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Readers change their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Readers delete their own profile"
  on public.profiles for delete to authenticated
  using ((select auth.uid()) = id);
