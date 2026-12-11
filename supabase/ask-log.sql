-- What readers ask in the Ask chat (lib/ask-log.ts). Run once in the
-- Supabase SQL editor, after profiles.sql.
--
-- Nothing in it identifies anyone: no IP address, no cookie, no account, the
-- time only to the hour, and postcodes, email addresses and phone numbers are
-- taken out before a question is saved. Rows are deleted after 90 days.

create table if not exists public.ask_questions (
  id bigint generated always as identity primary key,
  asked_at timestamptz not null,
  question text not null check (char_length(question) <= 300),
  answered_by text not null check (answered_by in ('ours', 'govuk', 'advice', 'not-covered')),
  page text check (char_length(page) <= 300)
);

create index if not exists ask_questions_asked_at on public.ask_questions (asked_at);

-- Row-level security on and no policies at all: nobody, signed in or not,
-- can read or write this table through the public API. Only the site's
-- server, with the secret key, can, and that key never reaches a browser.
alter table public.ask_questions enable row level security;

-- Delete anything older than 90 days, every night at 03:00 UTC. If the first
-- line errors, switch pg_cron on under Database, Extensions, and run this
-- part again.
create extension if not exists pg_cron;

select cron.schedule(
  'ask-questions-90-days',
  '0 3 * * *',
  $$delete from public.ask_questions where asked_at < now() - interval '90 days'$$
);
