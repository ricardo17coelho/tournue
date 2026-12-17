-- Tournue: a player's name comes from their profile.
-- When they change it, update it everywhere they play: their member rows and
-- the name of their solo entries (team names belong to the team and stay).

create or replace function public.sync_profile_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_name text := left(nullif(trim(new.display_name), ''), 80);
begin
  if new_name is null or new.display_name is not distinct from old.display_name then
    return new;
  end if;
  update public.participants p set name = new_name
  from public.participant_members m
  where m.participant_id = p.id and m.user_id = new.id and p.kind = 'player';
  update public.participant_members set display_name = new_name where user_id = new.id;
  return new;
end;
$$;

revoke execute on function public.sync_profile_name() from public, anon, authenticated;

create trigger profiles_sync_name
  after update of display_name on public.profiles
  for each row execute function public.sync_profile_name();
