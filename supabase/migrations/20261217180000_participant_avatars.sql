-- Tournue: a solo player's entry shows the photo from their profile.
-- participant_members is private, so the picture is copied onto the (public)
-- participant row, like the name, and kept in sync by triggers.
-- Pairs and teams have no picture of their own.

alter table public.participants add column avatar_url text;

-- Only pictures from the player's own folder in the avatars bucket are shown to
-- others, never an arbitrary URL someone wrote into their profile.
create or replace function public.member_avatar(pid uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select pr.avatar_url
  from public.participant_members m
  join public.profiles pr on pr.id = m.user_id
  where m.participant_id = pid
    and pr.avatar_url like '%/storage/v1/object/public/avatars/' || m.user_id::text || '/%'
  order by m.joined_at
  limit 1
$$;

revoke execute on function public.member_avatar(uuid) from public, anon, authenticated;

-- Always derived, so organisers cannot set it by hand
create or replace function public.set_participant_avatar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.avatar_url := case when new.kind = 'player' then public.member_avatar(new.id) end;
  return new;
end;
$$;

revoke execute on function public.set_participant_avatar() from public, anon, authenticated;

create trigger participants_avatar
  before insert or update on public.participants
  for each row execute function public.set_participant_avatar();

-- Re-derive when players join, leave or are moved to another entry
create or replace function public.refresh_participant_avatars()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.participants p set avatar_url = null
  where p.kind = 'player'
    and p.id in (
      select (case when tg_op = 'DELETE' then null else new.participant_id end)
      union select (case when tg_op = 'INSERT' then null else old.participant_id end)
    );
  return null;
end;
$$;

revoke execute on function public.refresh_participant_avatars() from public, anon, authenticated;

create trigger participant_members_avatar
  after insert or delete or update of participant_id on public.participant_members
  for each row execute function public.refresh_participant_avatars();

-- Re-derive when a player changes or removes their photo
create or replace function public.sync_profile_avatar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.avatar_url is not distinct from old.avatar_url then
    return new;
  end if;
  update public.participants p set avatar_url = null
  from public.participant_members m
  where m.participant_id = p.id and m.user_id = new.id and p.kind = 'player';
  return new;
end;
$$;

revoke execute on function public.sync_profile_avatar() from public, anon, authenticated;

create trigger profiles_sync_avatar
  after update of avatar_url on public.profiles
  for each row execute function public.sync_profile_avatar();

-- Existing entries
update public.participants set avatar_url = null where kind = 'player';
