-- ============================================================
-- ABU MANSI CUP (دورة قرية أبو منسي) — Supabase Schema
-- Run this in your Supabase SQL Editor when enabling Supabase
-- ============================================================

create table if not exists public.teams (
  id text primary key,
  name_en text not null,
  name_ar text not null,
  short_name text not null,
  group_name text not null default 'A',
  primary_color text not null default '#39FF14',
  secondary_color text not null default '#0A0E14',
  captain_name_en text not null,
  captain_name_ar text not null,
  coach_name_en text default '',
  coach_name_ar text default '',
  logo_url text,
  founded_year int default 2020,
  bonus_points int default 0,
  description_en text default '',
  description_ar text default '',
  created_at timestamptz default now()
);

create table if not exists public.players (
  id text primary key,
  team_id text references public.teams(id) on delete cascade,
  name_en text not null,
  name_ar text not null,
  position text not null check (position in ('GK','DEF','MID','FWD')),
  number int not null,
  age int default 22,
  nationality_en text default 'Egypt',
  nationality_ar text default 'مصر',
  photo_url text,
  goals int default 0,
  assists int default 0,
  clean_sheets int default 0,
  saves int default 0,
  yellow_cards int default 0,
  red_cards int default 0,
  matches_played int default 0,
  mvp_awards int default 0,
  rating numeric(3,1) default 7.0,
  is_captain boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.matches (
  id text primary key,
  stage text not null check (stage in ('GROUP','R16','QF','SF','FINAL')),
  group_name text,
  matchday int default 1,
  bracket_slot text,
  home_team_id text references public.teams(id) on delete set null,
  away_team_id text references public.teams(id) on delete set null,
  home_placeholder_en text,
  home_placeholder_ar text,
  away_placeholder_en text,
  away_placeholder_ar text,
  home_score int,
  away_score int,
  home_penalties int,
  away_penalties int,
  status text not null check (status in ('UPCOMING','LIVE','COMPLETED','POSTPONED')) default 'UPCOMING',
  minute int default 0,
  kickoff_at timestamptz not null,
  stadium_en text not null default 'Abu Mansi Central Stadium',
  stadium_ar text not null default 'ملعب أبو منسي المركزي',
  referee_en text default '',
  referee_ar text default '',
  featured boolean default false,
  events jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.news (
  id text primary key,
  type text not null check (type in ('NEWS','REPORT','ANNOUNCEMENT')) default 'NEWS',
  title_en text not null,
  title_ar text not null,
  summary_en text not null,
  summary_ar text not null,
  content_en text not null,
  content_ar text not null,
  image_url text,
  author_en text default 'Media Center',
  author_ar text default 'المركز الإعلامي',
  published_at timestamptz default now(),
  featured boolean default false
);

create table if not exists public.gallery (
  id text primary key,
  kind text not null check (kind in ('PHOTO','VIDEO')) default 'PHOTO',
  title_en text not null,
  title_ar text not null,
  url text not null,
  thumbnail_url text,
  category text default 'MATCH',
  created_at timestamptz default now()
);

create table if not exists public.notifications (
  id text primary key,
  level text not null check (level in ('INFO','LIVE','ALERT','RESULT')) default 'INFO',
  title_en text not null,
  title_ar text not null,
  message_en text not null,
  message_ar text not null,
  created_at timestamptz default now(),
  active boolean default true
);

create table if not exists public.sponsors (
  id text primary key,
  name_en text not null,
  name_ar text not null,
  tier text not null check (tier in ('PLATINUM','GOLD','OFFICIAL')) default 'OFFICIAL',
  website_url text default '#',
  logo_url text
);

create table if not exists public.settings (
  id text primary key default 'main',
  tournament_name_en text not null,
  tournament_name_ar text not null,
  subtitle_en text not null,
  subtitle_ar text not null,
  kickoff_date timestamptz not null,
  season text default '2026',
  stadium_en text not null,
  stadium_ar text not null,
  contact_email text not null,
  contact_phone text not null,
  prize_pool_en text not null,
  prize_pool_ar text not null,
  social_links jsonb default '{}'::jsonb
);

-- Enable Row Level Security (public read, authenticated admin write)
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.news enable row level security;
alter table public.gallery enable row level security;
alter table public.notifications enable row level security;
alter table public.sponsors enable row level security;
alter table public.settings enable row level security;

create policy "Public read teams" on public.teams for select using (true);
create policy "Auth write teams" on public.teams for all using (auth.role() = 'authenticated');
create policy "Public read players" on public.players for select using (true);
create policy "Auth write players" on public.players for all using (auth.role() = 'authenticated');
create policy "Public read matches" on public.matches for select using (true);
create policy "Auth write matches" on public.matches for all using (auth.role() = 'authenticated');
create policy "Public read news" on public.news for select using (true);
create policy "Auth write news" on public.news for all using (auth.role() = 'authenticated');
create policy "Public read gallery" on public.gallery for select using (true);
create policy "Auth write gallery" on public.gallery for all using (auth.role() = 'authenticated');
create policy "Public read notifications" on public.notifications for select using (true);
create policy "Auth write notifications" on public.notifications for all using (auth.role() = 'authenticated');
create policy "Public read sponsors" on public.sponsors for select using (true);
create policy "Auth write sponsors" on public.sponsors for all using (auth.role() = 'authenticated');
create policy "Public read settings" on public.settings for select using (true);
create policy "Auth write settings" on public.settings for all using (auth.role() = 'authenticated');
