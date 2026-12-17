-- Tournue: preview a team from its team code, so the join page can show
-- "Join team <name> (1/2)" before the player commits.
-- Anyone holding the (secret) team code may see the team's name and members.

create or replace function public.get_team_invite(team_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.participants;
  t public.tournaments;
  bounds record;
begin
  select pp.* into p
  from public.participant_codes c
  join public.participants pp on pp.id = c.participant_id
  where c.code = upper(trim(get_team_invite.team_code));
  if not found then
    return null;
  end if;
  select * into t from public.tournaments where id = p.tournament_id;
  select * into bounds from public.entry_size_bounds(t.entry_kind, t.team_min_size, t.team_max_size);

  return jsonb_build_object(
    'participant_id', p.id,
    'tournament_slug', t.slug,
    'name', p.name,
    'status', p.registration_status,
    'members', (select coalesce(jsonb_agg(m.display_name order by m.joined_at), '[]'::jsonb)
                from public.participant_members m where m.participant_id = p.id),
    'min_members', bounds.lo,
    'max_members', bounds.hi
  );
end;
$$;

grant execute on function public.get_team_invite(text) to anon, authenticated;
