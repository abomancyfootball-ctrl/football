-- ============================================================
-- ABU MANSI CUP — Free Supabase Cloud Sync Setup (Copy & Run)
-- 1) Go to https://supabase.com -> New Project (Free)
-- 2) Open SQL Editor -> New Query -> Paste ALL of this -> Run
-- ============================================================

create table if not exists public.tournament_state (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.tournament_state enable row level security;

-- Everyone (all visitors & phones) can READ tournament data
drop policy if exists "Public read tournament state" on public.tournament_state;
create policy "Public read tournament state"
  on public.tournament_state
  for select
  using (true);

-- ONLY authenticated Admin can INSERT or UPDATE tournament data
drop policy if exists "Admin write tournament state" on public.tournament_state;
create policy "Admin write tournament state"
  on public.tournament_state
  for insert
  to authenticated
  with check (auth.uid() is not null);

drop policy if exists "Admin update tournament state" on public.tournament_state;
create policy "Admin update tournament state"
  on public.tournament_state
  for update
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- Optional: public storage bucket for team logos & match photos
insert into storage.buckets (id, name, public)
values ('tournament-media', 'tournament-media', true)
on conflict (id) do nothing;

drop policy if exists "Public view media" on storage.objects;
create policy "Public view media"
  on storage.objects
  for select
  using (bucket_id = 'tournament-media');

drop policy if exists "Admin upload media" on storage.objects;
create policy "Admin upload media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'tournament-media');
