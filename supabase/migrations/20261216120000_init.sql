-- Tournue: initial schema
-- Multi-sport tournaments with realtime updates.
--
-- Conventions
--   * Every tournament-owned table carries `tournament_id`, so that
--     (a) RLS policies are one cheap lookup and
--     (b) Realtime subscriptions can filter with `tournament_id=eq.<id>`.
--   * Sport-specific rules live in `tournaments.settings` (jsonb) and are
--     interpreted by the client engine (src/engine). The database stays
--     sport-agnostic.

-------------------------------------------------------------------------------
-- Enums
-------------------------------------------------------------------------------

create type public.tournament_status as enum ('draft', 'registration', 'live', 'finished', 'archived');
create type public.tournament_visibility as enum ('public', 'unlisted', 'private');
create type public.tournament_mode as enum ('physical', 'online', 'hybrid');
create type public.staff_role as enum ('owner', 'admin', 'referee');
create type public.participant_kind as enum ('player', 'pair', 'team');
create type public.stage_format as enum (
  'round_robin',
  'single_elimination',
  'double_elimination',
  'swiss',
  'americano',
  'mexicano'
);
create type public.match_status as enum ('scheduled', 'live', 'finished', 'cancelled');
create type public.match_result as enum ('home', 'away', 'draw');
create type public.advance_outcome as enum ('winner', 'loser');

-------------------------------------------------------------------------------
-- Generic helpers
-------------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-------------------------------------------------------------------------------
-- Profiles
-------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  locale text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-------------------------------------------------------------------------------
-- Tournaments
-------------------------------------------------------------------------------

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- short public code used in share links: /t/<slug>
  slug text not null unique default substr(md5(gen_random_uuid()::text), 1, 10),
  name text not null check (char_length(name) between 1 and 120),
  description text,
  sport text not null,                       -- key of a sport preset, e.g. 'football', 'padel', 'ea_fc'
  mode public.tournament_mode not null default 'physical',
  status public.tournament_status not null default 'draft',
  visibility public.tournament_visibility not null default 'unlisted',
  starts_at timestamptz,
  ends_at timestamptz,
  location text,
  timezone text not null default 'Europe/Zurich',
  settings jsonb not null default '{}'::jsonb, -- scoring, points per result, tiebreakers, ...
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tournaments_owner_idx on public.tournaments (owner_id);

create trigger tournaments_updated_at before update on public.tournaments
  for each row execute function public.set_updated_at();

create table public.tournament_staff (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.staff_role not null,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id)
);

create index tournament_staff_user_idx on public.tournament_staff (user_id);

-- Owner automatically becomes staff
create or replace function public.handle_new_tournament()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.tournament_staff (tournament_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$;

create trigger on_tournament_created after insert on public.tournaments
  for each row execute function public.handle_new_tournament();

-- Access helpers (security definer to avoid recursive RLS evaluation)
create or replace function public.has_tournament_role(tid uuid, roles public.staff_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tournament_staff s
    where s.tournament_id = tid
      and s.user_id = (select auth.uid())
      and s.role = any (roles)
  );
$$;

create or replace function public.can_manage_tournament(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_tournament_role(tid, array['owner', 'admin']::public.staff_role[]);
$$;

create or replace function public.can_score_tournament(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_tournament_role(tid, array['owner', 'admin', 'referee']::public.staff_role[]);
$$;

create or replace function public.can_view_tournament(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tournaments t
    where t.id = tid
      and (t.visibility in ('public', 'unlisted')
           or public.has_tournament_role(tid, array['owner', 'admin', 'referee']::public.staff_role[]))
  );
$$;

-------------------------------------------------------------------------------
-- Participants, locations, stages, groups
-------------------------------------------------------------------------------

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  kind public.participant_kind not null default 'player',
  user_id uuid references auth.users (id) on delete set null, -- optional link to an account
  seed integer,
  members text[] not null default '{}',      -- names of team / pair members
  meta jsonb not null default '{}'::jsonb,   -- gamer tag, platform id, club, rating, ...
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index participants_tournament_idx on public.participants (tournament_id);
create trigger participants_updated_at before update on public.participants
  for each row execute function public.set_updated_at();

-- Courts, pitches, tables, consoles, ...
create table public.locations (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  name text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index locations_tournament_idx on public.locations (tournament_id);

create table public.stages (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  name text not null,
  position integer not null default 0,
  format public.stage_format not null,
  settings jsonb not null default '{}'::jsonb, -- legs, groups count, qualifiers per group, swiss rounds, ...
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stages_tournament_idx on public.stages (tournament_id);
create trigger stages_updated_at before update on public.stages
  for each row execute function public.set_updated_at();

create table public.stage_groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  stage_id uuid not null references public.stages (id) on delete cascade,
  name text not null,
  position integer not null default 0
);

create index stage_groups_stage_idx on public.stage_groups (stage_id);

create table public.stage_entries (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  stage_id uuid not null references public.stages (id) on delete cascade,
  group_id uuid references public.stage_groups (id) on delete cascade,
  participant_id uuid not null references public.participants (id) on delete cascade,
  seed integer,
  primary key (stage_id, participant_id)
);

create index stage_entries_tournament_idx on public.stage_entries (tournament_id);

-------------------------------------------------------------------------------
-- Matches
-------------------------------------------------------------------------------

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  stage_id uuid not null references public.stages (id) on delete cascade,
  group_id uuid references public.stage_groups (id) on delete cascade,
  round integer not null,
  position integer not null default 0,        -- order inside the round / bracket slot
  bracket text,                               -- 'winners' | 'losers' | 'final' for elimination stages

  -- Sides. Arrays so one model covers 1v1, fixed teams, fixed pairs and
  -- rotating partners (Americano/Mexicano).
  home_ids uuid[] not null default '{}',
  away_ids uuid[] not null default '{}',
  home_label text,                            -- placeholder until known, e.g. "Winner M3"
  away_label text,

  -- Bracket wiring: where each side comes from
  home_from_match uuid references public.matches (id) on delete set null,
  home_from_outcome public.advance_outcome,
  away_from_match uuid references public.matches (id) on delete set null,
  away_from_outcome public.advance_outcome,

  location_id uuid references public.locations (id) on delete set null,
  scheduled_at timestamptz,
  status public.match_status not null default 'scheduled',

  -- Sport-specific score detail, e.g. {"sets": [[6,4],[3,6],[10,8]]}
  score jsonb not null default '{}'::jsonb,
  -- Normalised totals used for standings (goals, sets won, points, ...)
  home_score integer,
  away_score integer,
  result public.match_result,

  updated_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index matches_tournament_idx on public.matches (tournament_id);
create index matches_stage_idx on public.matches (stage_id, round, position);
create index matches_home_from_idx on public.matches (home_from_match);
create index matches_away_from_idx on public.matches (away_from_match);

create trigger matches_updated_at before update on public.matches
  for each row execute function public.set_updated_at();

-- Propagate winners/losers into dependent bracket matches.
create or replace function public.advance_bracket()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  winner_ids uuid[];
  loser_ids uuid[];
begin
  if new.status <> 'finished' or new.result is null or new.result = 'draw' then
    return new;
  end if;

  if new.result = 'home' then
    winner_ids := new.home_ids; loser_ids := new.away_ids;
  else
    winner_ids := new.away_ids; loser_ids := new.home_ids;
  end if;

  update public.matches m
     set home_ids = case m.home_from_outcome when 'winner' then winner_ids else loser_ids end
   where m.home_from_match = new.id;

  update public.matches m
     set away_ids = case m.away_from_outcome when 'winner' then winner_ids else loser_ids end
   where m.away_from_match = new.id;

  return new;
end;
$$;

create trigger matches_advance_bracket
  after insert or update of status, result, home_ids, away_ids on public.matches
  for each row execute function public.advance_bracket();

-------------------------------------------------------------------------------
-- Row level security
-------------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_staff enable row level security;
alter table public.participants enable row level security;
alter table public.locations enable row level security;
alter table public.stages enable row level security;
alter table public.stage_groups enable row level security;
alter table public.stage_entries enable row level security;
alter table public.matches enable row level security;

-- profiles
create policy "profiles are readable by everyone" on public.profiles
  for select using (true);
create policy "users update their own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- tournaments
create policy "view public, unlisted or staffed tournaments" on public.tournaments
  for select using (
    visibility in ('public', 'unlisted')
    or public.has_tournament_role(id, array['owner', 'admin', 'referee']::public.staff_role[])
  );
create policy "authenticated users create tournaments" on public.tournaments
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "managers update tournaments" on public.tournaments
  for update to authenticated using (public.can_manage_tournament(id)) with check (public.can_manage_tournament(id));
create policy "owners delete tournaments" on public.tournaments
  for delete to authenticated using (owner_id = (select auth.uid()));

-- staff
create policy "staff visible to staff" on public.tournament_staff
  for select to authenticated using (public.can_score_tournament(tournament_id));
create policy "managers add staff" on public.tournament_staff
  for insert to authenticated with check (public.can_manage_tournament(tournament_id) and role <> 'owner');
create policy "managers change staff" on public.tournament_staff
  for update to authenticated using (public.can_manage_tournament(tournament_id) and role <> 'owner')
  with check (role <> 'owner');
create policy "managers remove staff" on public.tournament_staff
  for delete to authenticated using (public.can_manage_tournament(tournament_id) and role <> 'owner');

-- Tournament-owned tables: viewers read, managers write.
do $$
declare
  t text;
begin
  foreach t in array array['participants', 'locations', 'stages', 'stage_groups', 'stage_entries'] loop
    execute format('create policy "read with tournament" on public.%I for select using (public.can_view_tournament(tournament_id))', t);
    execute format('create policy "managers insert" on public.%I for insert to authenticated with check (public.can_manage_tournament(tournament_id))', t);
    execute format('create policy "managers update" on public.%I for update to authenticated using (public.can_manage_tournament(tournament_id)) with check (public.can_manage_tournament(tournament_id))', t);
    execute format('create policy "managers delete" on public.%I for delete to authenticated using (public.can_manage_tournament(tournament_id))', t);
  end loop;
end;
$$;

-- matches: managers create/delete, referees may also score
create policy "read with tournament" on public.matches
  for select using (public.can_view_tournament(tournament_id));
create policy "managers insert" on public.matches
  for insert to authenticated with check (public.can_manage_tournament(tournament_id));
create policy "scorers update" on public.matches
  for update to authenticated using (public.can_score_tournament(tournament_id))
  with check (public.can_score_tournament(tournament_id));
create policy "managers delete" on public.matches
  for delete to authenticated using (public.can_manage_tournament(tournament_id));

-------------------------------------------------------------------------------
-- Realtime
-------------------------------------------------------------------------------

alter publication supabase_realtime add table
  public.tournaments,
  public.participants,
  public.locations,
  public.stages,
  public.stage_groups,
  public.stage_entries,
  public.matches;
