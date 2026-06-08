-- Run this in your Supabase SQL Editor at supabase.com → SQL Editor

-- Waitlist table
create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz default now()
);

alter table waitlist enable row level security;

-- Anyone can insert their email (to join the waitlist)
create policy "anyone can join waitlist" on waitlist
  for insert with check (true);

-- Anon can select — admin page is password-gated on the frontend
create policy "anon can read waitlist" on waitlist
  for select using (true);


-- Survey responses table
create table survey_responses (
  id uuid primary key default gen_random_uuid(),
  email text,
  role text not null,
  team_size text not null,
  pain_score integer not null check (pain_score >= 1 and pain_score <= 10),
  current_tools text not null,
  biggest_challenge text not null,
  willingness_to_pay text not null,
  created_at timestamptz default now()
);

alter table survey_responses enable row level security;

-- Anyone can submit a survey
create policy "anyone can submit survey" on survey_responses
  for insert with check (true);

-- Anon can select — admin page is password-gated on the frontend
create policy "anon can read surveys" on survey_responses
  for select using (true);
