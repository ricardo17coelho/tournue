-- Tournue: player registration, invites and teams of real accounts
--
-- Model
--   * A tournament decides how entries are created (`registration_mode`):
--       closed  – only organisers add entries (by name, as before)
--       invite  – signed-in players join with an invite code
--       open    – any signed-in player joins while status = 'registration'
--   * `entry_kind` says what one entry is: a single player, a pair or a team.
--   * Every player who joins has their own account. `participant_members`
--     links accounts to entries; a solo entry has one member, a team has
--     between `team_min_size` and `team_max_size` (pairs: exactly 2).
--   * The first player of a team creates it and receives a secret team code
--     (`participant_codes`) that teammates use to join.
--   * Players never write tables directly: they call the security-definer
--     functions below, which check every rule server-side. Errors are raised
--     with a stable message key (e.g. 'invalid_code') that the client
--     translates.

-------------------------------------------------------------------------------
-- Enums and columns
-------------------------------------------------------------------------------

create type public.registration_mode as enum ('closed', 'invite', 'open');
create type public.registration_status as enum ('pending', 'confirmed', 'rejected');

alter table public.tournaments
  add column registration_mode public.registration_mode not null default 'closed',
  add column entry_kind public.participant_kind not null default 'player',
  add column require_approval boolean not null default false,
  add column require_account boolean not null default false,
  add column show_team_list boolean not null default false,
  add column max_participants integer
    check (max_participants is null or max_participants between 2 and 1024),
  add column team_min_size integer not null default 2 check (team_min_size between 1 and 50),
  add column team_max_size integer check (team_max_size is null or team_max_size between 1 and 50),
  add constraint tournaments_team_size_check
    check (team_max_size is null or team_max_size >= team_min_size);

-- Replaced by participant_members (never used by the app).
alter table public.participants drop column user_id;

alter table public.participants
  add column registration_status public.registration_status not null default 'confirmed',
  -- target for composite foreign keys that keep tournament_id consistent
  add constraint participants_id_tournament_key unique (id, tournament_id);

-------------------------------------------------------------------------------
-- Helpers
-------------------------------------------------------------------------------

-- Random code from an unambiguous alphabet (no 0/O, 1/I/L), e.g. 'K7QX2MZP4A'.
create or replace function public.gen_code(len integer default 10)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  bytes bytea := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid());
  result text := '';
  i integer := 0;
begin
  if len < 4 or len > 20 then
    raise exception 'code length must be between 4 and 20';
  end if;
  while char_length(result) < len loop
    -- bytes 6 and 8 of a v4 uuid carry version/variant bits
    if i % 16 not in (6, 8) then
      result := result || substr(alphabet, (get_byte(bytes, i) % char_length(alphabet)) + 1, 1);
    end if;
    i := i + 1;
  end loop;
  return result;
end;
$$;

-- Members per entry for an entry kind: lo..hi (hi null = no limit).
create or replace function public.entry_size_bounds(
  kind public.participant_kind, team_min integer, team_max integer,
  out lo integer, out hi integer)
language sql
immutable
set search_path = ''
as $$
  select case kind when 'player' then 1 when 'pair' then 2 else team_min end,
         case kind when 'player' then 1 when 'pair' then 2 else team_max end;
$$;

-------------------------------------------------------------------------------
-- Tables
-------------------------------------------------------------------------------

-- Accounts that belong to an entry. One entry per player per tournament.
create table public.participant_members (
  participant_id uuid not null,
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  joined_at timestamptz not null default now(),
  primary key (participant_id, user_id),
  unique (tournament_id, user_id),
  foreign key (participant_id, tournament_id)
    references public.participants (id, tournament_id) on delete cascade on update cascade
);

create index participant_members_user_idx on public.participant_members (user_id);

-- Secret code teammates use to join a team. Visible to members and organisers.
create table public.participant_codes (
  participant_id uuid primary key,
  tournament_id uuid not null,
  code text not null unique default public.gen_code(10),
  created_at timestamptz not null default now(),
  foreign key (participant_id, tournament_id)
    references public.participants (id, tournament_id) on delete cascade on update cascade
);

create index participant_codes_tournament_idx on public.participant_codes (tournament_id);

-- Tournament invite codes (registration_mode = 'invite'). Organisers only.
create table public.tournament_invites (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  code text not null unique default public.gen_code(10),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  expires_at timestamptz,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index tournament_invites_tournament_idx on public.tournament_invites (tournament_id);

-------------------------------------------------------------------------------
-- Access helpers
-------------------------------------------------------------------------------

create or replace function public.is_tournament_member(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.participant_members m
    where m.tournament_id = tid and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_entry_member(pid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.participant_members m
    where m.participant_id = pid and m.user_id = (select auth.uid())
  );
$$;

-- Players registered in a private tournament can see it too.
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
           or public.has_tournament_role(tid, array['owner', 'admin', 'referee']::public.staff_role[])
           or public.is_tournament_member(tid))
  );
$$;

-- Pending and rejected entries are visible to organisers and to their own members only.
create or replace function public.can_view_participant(pid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.participants p
    where p.id = pid
      and public.can_view_tournament(p.tournament_id)
      and (p.registration_status = 'confirmed'
           or public.can_manage_tournament(p.tournament_id)
           or public.is_entry_member(p.id))
  );
$$;

-------------------------------------------------------------------------------
-- "Require accounts": every new entry must have at least one member account.
-- Deferred to commit so the join functions can insert entry + member together.
-------------------------------------------------------------------------------

create or replace function public.check_entry_has_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.tournaments t where t.id = new.tournament_id and t.require_account)
     and exists (select 1 from public.participants p where p.id = new.id)
     and not exists (select 1 from public.participant_members m where m.participant_id = new.id) then
    raise exception 'account_required' using errcode = 'P0001',
      hint = 'This tournament only accepts players who joined with an account.';
  end if;
  return null;
end;
$$;

create constraint trigger participants_require_account
  after insert on public.participants
  deferrable initially deferred
  for each row execute function public.check_entry_has_account();

-------------------------------------------------------------------------------
-- Registration internals (not callable by clients)
-------------------------------------------------------------------------------

create or replace function public.raise_registration_error(key text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  raise exception '%', key using errcode = 'P0001';
end;
$$;

-- Locks the tournament and checks that registration is open and, in invite
-- mode, that the code is valid. code_mode: 'consume' (count a use), 'check',
-- or 'skip' (caller already proved access, e.g. with a team code).
create or replace function public.registration_target(tid uuid, invite_code text, code_mode text)
returns public.tournaments
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  inv public.tournament_invites;
begin
  if (select auth.uid()) is null then
    perform public.raise_registration_error('not_signed_in');
  end if;
  select * into t from public.tournaments where id = tid for update;
  if not found then
    perform public.raise_registration_error('not_found');
  end if;
  if t.registration_mode = 'closed' or t.status <> 'registration' then
    perform public.raise_registration_error('registration_closed');
  end if;
  if t.registration_mode = 'invite' and code_mode <> 'skip' then
    if nullif(trim(invite_code), '') is null then
      perform public.raise_registration_error('invite_required');
    end if;
    select * into inv from public.tournament_invites i
    where i.tournament_id = t.id and i.code = upper(trim(invite_code))
    for update;
    if not found or inv.revoked
       or (inv.expires_at is not null and inv.expires_at <= now())
       or (inv.max_uses is not null and inv.uses >= inv.max_uses) then
      perform public.raise_registration_error('invalid_code');
    end if;
    if code_mode = 'consume' then
      update public.tournament_invites set uses = uses + 1 where id = inv.id;
    end if;
  end if;
  if public.is_tournament_member(t.id) then
    perform public.raise_registration_error('already_registered');
  end if;
  return t;
end;
$$;

create or replace function public.active_entry_count(tid uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.participants
  where tournament_id = tid and registration_status in ('pending', 'confirmed');
$$;

create or replace function public.my_display_name(fallback text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select left(coalesce(
    nullif(trim(fallback), ''),
    nullif(trim((select display_name from public.profiles where id = (select auth.uid()))), ''),
    'Player'), 80);
$$;

create or replace function public.check_entry_meta(meta jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
  if meta is null then
    return '{}'::jsonb;
  end if;
  if jsonb_typeof(meta) <> 'object' or length(meta::text) > 2000 then
    perform public.raise_registration_error('invalid_meta');
  end if;
  return meta;
end;
$$;

-- Creates an entry for the current user (already checked by registration_target).
create or replace function public.create_entry(t public.tournaments, entry_name text, display_name text, meta jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  pid uuid;
begin
  if t.max_participants is not null and public.active_entry_count(t.id) >= t.max_participants then
    perform public.raise_registration_error('full');
  end if;
  insert into public.participants (tournament_id, name, kind, registration_status, seed, meta)
  values (
    t.id,
    entry_name,
    t.entry_kind,
    case when t.require_approval then 'pending' else 'confirmed' end::public.registration_status,
    (select coalesce(max(seed), 0) + 1 from public.participants where tournament_id = t.id),
    public.check_entry_meta(meta)
  )
  returning id into pid;
  insert into public.participant_members (participant_id, tournament_id, user_id, display_name)
  values (pid, t.id, (select auth.uid()), display_name);
  return pid;
end;
$$;

-------------------------------------------------------------------------------
-- Registration API (called by players)
-------------------------------------------------------------------------------

-- Everything the join page needs. Returns null when the tournament does not
-- exist or is private and the caller has no valid code and no role in it.
create or replace function public.get_join_info(slug text, code text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  code_valid boolean;
  bounds record;
  entries integer;
  reason text;
  mine jsonb;
  teams jsonb;
begin
  select * into t from public.tournaments where tournaments.slug = get_join_info.slug;
  if not found then
    return null;
  end if;

  if t.registration_mode = 'invite' and nullif(trim(code), '') is not null then
    code_valid := exists (
      select 1 from public.tournament_invites i
      where i.tournament_id = t.id and i.code = upper(trim(get_join_info.code)) and not i.revoked
        and (i.expires_at is null or i.expires_at > now())
        and (i.max_uses is null or i.uses < i.max_uses)
    );
  end if;

  if t.visibility = 'private' and not coalesce(code_valid, false)
     and not public.can_view_tournament(t.id) then
    return null;
  end if;

  select * into bounds from public.entry_size_bounds(t.entry_kind, t.team_min_size, t.team_max_size);
  entries := public.active_entry_count(t.id);

  reason := case
    when t.registration_mode = 'closed' or t.status <> 'registration' then 'registration_closed'
    when t.registration_mode = 'invite' and nullif(trim(code), '') is null then 'invite_required'
    when t.registration_mode = 'invite' and not code_valid then 'invalid_code'
  end;

  select jsonb_build_object(
      'participant_id', p.id,
      'name', p.name,
      'kind', p.kind,
      'status', p.registration_status,
      'team_code', c.code,
      'members', (select coalesce(jsonb_agg(jsonb_build_object('user_id', mm.user_id, 'display_name', mm.display_name)
                                            order by mm.joined_at), '[]'::jsonb)
                  from public.participant_members mm where mm.participant_id = p.id))
    into mine
  from public.participant_members m
  join public.participants p on p.id = m.participant_id
  left join public.participant_codes c on c.participant_id = p.id
  where m.tournament_id = t.id and m.user_id = (select auth.uid());

  if t.show_team_list and t.entry_kind <> 'player' and reason is null then
    select coalesce(jsonb_agg(jsonb_build_object('participant_id', p.id, 'name', p.name, 'members', n.members)
                              order by p.name), '[]'::jsonb)
      into teams
    from public.participants p
    cross join lateral (
      select count(*)::integer as members from public.participant_members m where m.participant_id = p.id
    ) n
    where p.tournament_id = t.id and p.registration_status in ('pending', 'confirmed')
      and n.members > 0 and (bounds.hi is null or n.members < bounds.hi);
  end if;

  return jsonb_build_object(
    'tournament', jsonb_build_object(
      'id', t.id, 'slug', t.slug, 'name', t.name, 'description', t.description, 'sport', t.sport,
      'mode', t.mode, 'status', t.status, 'starts_at', t.starts_at, 'location', t.location),
    'registration', jsonb_build_object(
      'mode', t.registration_mode, 'entry_kind', t.entry_kind,
      'min_members', bounds.lo, 'max_members', bounds.hi,
      'require_approval', t.require_approval, 'require_account', t.require_account,
      'show_team_list', t.show_team_list,
      'max_participants', t.max_participants, 'entries', entries,
      'full', t.max_participants is not null and entries >= t.max_participants),
    'code_valid', code_valid,
    'reason', reason,
    'my_entry', mine,
    'teams', teams
  );
end;
$$;

-- Solo tournaments: join as a single player. Returns the new participant id.
create or replace function public.join_tournament(slug text, code text default null, name text default null, meta jsonb default '{}')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  player_name text;
begin
  select * into t from public.tournaments where tournaments.slug = join_tournament.slug;
  if not found then
    perform public.raise_registration_error('not_found');
  end if;
  t := public.registration_target(t.id, code, 'consume');
  if t.entry_kind <> 'player' then
    perform public.raise_registration_error('wrong_entry_kind');
  end if;
  player_name := public.my_display_name(name);
  return public.create_entry(t, player_name, player_name, meta);
end;
$$;

-- Pair/team tournaments: create a team as its first member.
-- Returns { participant_id, team_code }.
create or replace function public.create_team(
  slug text, team_name text, code text default null, display_name text default null, meta jsonb default '{}')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  pid uuid;
  team_code text;
begin
  select * into t from public.tournaments where tournaments.slug = create_team.slug;
  if not found then
    perform public.raise_registration_error('not_found');
  end if;
  t := public.registration_target(t.id, code, 'consume');
  if t.entry_kind = 'player' then
    perform public.raise_registration_error('wrong_entry_kind');
  end if;
  if nullif(trim(team_name), '') is null then
    perform public.raise_registration_error('name_required');
  end if;
  pid := public.create_entry(t, left(trim(team_name), 80), public.my_display_name(display_name), meta);
  insert into public.participant_codes (participant_id, tournament_id)
  values (pid, t.id)
  returning participant_codes.code into team_code;
  return jsonb_build_object('participant_id', pid, 'team_code', team_code);
end;
$$;

-- Join an existing team, with its team code, or (when the organiser shows the
-- team list) by picking it plus the tournament invite code if needed.
create or replace function public.join_team(
  team_code text default null, participant_id uuid default null,
  code text default null, display_name text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  p public.participants;
  bounds record;
  members integer;
begin
  if nullif(trim(team_code), '') is not null then
    select pp.* into p from public.participant_codes c
    join public.participants pp on pp.id = c.participant_id
    where c.code = upper(trim(join_team.team_code));
    if not found then
      perform public.raise_registration_error('team_not_found');
    end if;
    t := public.registration_target(p.tournament_id, null, 'skip');
  elsif join_team.participant_id is not null then
    select * into p from public.participants pp where pp.id = join_team.participant_id;
    if not found then
      perform public.raise_registration_error('team_not_found');
    end if;
    t := public.registration_target(p.tournament_id, code, 'check');
    if not t.show_team_list then
      perform public.raise_registration_error('team_not_found');
    end if;
  else
    perform public.raise_registration_error('team_not_found');
  end if;

  if t.entry_kind = 'player' then
    perform public.raise_registration_error('wrong_entry_kind');
  end if;

  -- lock the entry so two players cannot take the last spot at once
  select * into p from public.participants pp where pp.id = p.id for update;
  if p.registration_status = 'rejected' then
    perform public.raise_registration_error('team_rejected');
  end if;
  select count(*)::integer into members from public.participant_members m where m.participant_id = p.id;
  if members = 0 then
    -- name-only entry created by the organiser: not joinable
    perform public.raise_registration_error('team_not_found');
  end if;
  select * into bounds from public.entry_size_bounds(t.entry_kind, t.team_min_size, t.team_max_size);
  if bounds.hi is not null and members >= bounds.hi then
    perform public.raise_registration_error('team_full');
  end if;

  insert into public.participant_members (participant_id, tournament_id, user_id, display_name)
  values (p.id, t.id, (select auth.uid()), public.my_display_name(join_team.display_name));
  return p.id;
end;
$$;

-- Leave the entry you belong to, while the tournament has not started.
-- The entry is deleted when its last member leaves.
create or replace function public.leave_entry(tournament_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  pid uuid;
  entry_status public.registration_status;
  t_status public.tournament_status;
begin
  if (select auth.uid()) is null then
    perform public.raise_registration_error('not_signed_in');
  end if;
  select p.id, p.registration_status, t.status into pid, entry_status, t_status
  from public.participant_members m
  join public.participants p on p.id = m.participant_id
  join public.tournaments t on t.id = m.tournament_id
  where m.tournament_id = leave_entry.tournament_id and m.user_id = (select auth.uid())
  for update of p;
  if not found then
    perform public.raise_registration_error('not_a_member');
  end if;
  if t_status not in ('draft', 'registration') then
    perform public.raise_registration_error('registration_closed');
  end if;
  if entry_status = 'rejected' then
    perform public.raise_registration_error('team_rejected');
  end if;
  delete from public.participant_members m
  where m.participant_id = pid and m.user_id = (select auth.uid());
  if not exists (select 1 from public.participant_members m where m.participant_id = pid) then
    delete from public.participants p where p.id = pid;
  end if;
end;
$$;

-- Members edit their entry (name, gamer tag, ...) and their own display name
-- while the tournament has not started.
create or replace function public.update_my_entry(
  participant_id uuid, name text default null, meta jsonb default null, display_name text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t_status public.tournament_status;
begin
  select t.status into t_status
  from public.participant_members m
  join public.tournaments t on t.id = m.tournament_id
  where m.participant_id = update_my_entry.participant_id and m.user_id = (select auth.uid());
  if not found then
    perform public.raise_registration_error('not_a_member');
  end if;
  if t_status not in ('draft', 'registration') then
    perform public.raise_registration_error('registration_closed');
  end if;
  update public.participants p set
    name = coalesce(left(nullif(trim(update_my_entry.name), ''), 80), p.name),
    meta = coalesce(public.check_entry_meta(update_my_entry.meta), p.meta)
  where p.id = update_my_entry.participant_id;
  if nullif(trim(update_my_entry.display_name), '') is not null then
    update public.participant_members m set display_name = left(trim(update_my_entry.display_name), 80)
    where m.participant_id = update_my_entry.participant_id and m.user_id = (select auth.uid());
  end if;
end;
$$;

-- Internals stay private; the API is for signed-in users (get_join_info also for anon).
revoke execute on function
  public.raise_registration_error(text),
  public.registration_target(uuid, text, text),
  public.active_entry_count(uuid),
  public.my_display_name(text),
  public.check_entry_meta(jsonb),
  public.create_entry(public.tournaments, text, text, jsonb),
  public.check_entry_has_account()
from public, anon, authenticated;

revoke execute on function
  public.join_tournament(text, text, text, jsonb),
  public.create_team(text, text, text, text, jsonb),
  public.join_team(text, uuid, text, text),
  public.leave_entry(uuid),
  public.update_my_entry(uuid, text, jsonb, text)
from public, anon;
grant execute on function
  public.join_tournament(text, text, text, jsonb),
  public.create_team(text, text, text, text, jsonb),
  public.join_team(text, uuid, text, text),
  public.leave_entry(uuid),
  public.update_my_entry(uuid, text, jsonb, text)
to authenticated;
grant execute on function public.get_join_info(text, text) to anon, authenticated;

-------------------------------------------------------------------------------
-- Row level security
-------------------------------------------------------------------------------

alter table public.participant_members enable row level security;
alter table public.participant_codes enable row level security;
alter table public.tournament_invites enable row level security;

-- tournaments: registered players also see private tournaments
drop policy "view public, unlisted or staffed tournaments" on public.tournaments;
create policy "view public, unlisted, staffed or joined tournaments" on public.tournaments
  for select using (
    visibility in ('public', 'unlisted')
    or public.has_tournament_role(id, array['owner', 'admin', 'referee']::public.staff_role[])
    or public.is_tournament_member(id)
  );

-- participants: hide pending/rejected entries from the public
drop policy "read with tournament" on public.participants;
-- (row columns, not can_view_participant: `insert ... returning` must see the new row)
create policy "read visible entries" on public.participants
  for select using (
    public.can_view_tournament(tournament_id)
    and (registration_status = 'confirmed'
         or public.can_manage_tournament(tournament_id)
         or public.is_entry_member(id))
  );

-- members: readable with their entry; organisers move/remove players.
-- Players join and leave through the functions above (no insert policy).
create policy "read with entry" on public.participant_members
  for select using (public.can_view_participant(participant_id));
create policy "managers update" on public.participant_members
  for update to authenticated using (public.can_manage_tournament(tournament_id))
  with check (public.can_manage_tournament(tournament_id));
create policy "managers delete" on public.participant_members
  for delete to authenticated using (public.can_manage_tournament(tournament_id));

-- team codes: the team's members and organisers
create policy "members and managers read" on public.participant_codes
  for select to authenticated
  using (public.is_entry_member(participant_id) or public.can_manage_tournament(tournament_id));
create policy "managers insert" on public.participant_codes
  for insert to authenticated with check (public.can_manage_tournament(tournament_id));
create policy "managers delete" on public.participant_codes
  for delete to authenticated using (public.can_manage_tournament(tournament_id));

-- invites: organisers only
create policy "managers read" on public.tournament_invites
  for select to authenticated using (public.can_manage_tournament(tournament_id));
create policy "managers insert" on public.tournament_invites
  for insert to authenticated with check (public.can_manage_tournament(tournament_id));
create policy "managers update" on public.tournament_invites
  for update to authenticated using (public.can_manage_tournament(tournament_id))
  with check (public.can_manage_tournament(tournament_id));
create policy "managers delete" on public.tournament_invites
  for delete to authenticated using (public.can_manage_tournament(tournament_id));

-------------------------------------------------------------------------------
-- Realtime
-------------------------------------------------------------------------------

alter publication supabase_realtime add table
  public.participant_members,
  public.participant_codes,
  public.tournament_invites;
