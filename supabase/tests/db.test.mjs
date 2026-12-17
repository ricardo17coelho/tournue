import { readdirSync, readFileSync } from 'node:fs'
// Database tests: schema, triggers and RLS, against an in-process Postgres (PGlite).
// Supabase-specific bits (auth schema, roles, realtime publication) are stubbed.
// Run: pnpm test:db
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
// Applies every migration in order
const dir = new URL('../migrations/', import.meta.url)
const migration = readdirSync(dir).filter(f => f.endsWith('.sql')).toSorted().map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n')

// Minimal Supabase environment stubs
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create publication supabase_realtime;
  create schema storage;
  create table storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id), name text not null, owner uuid);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$
    select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to authenticated;
  grant execute on function storage.foldername(text) to anon, authenticated;
`)
await db.exec(migration)
await db.exec(`
  grant usage on schema public to anon, authenticated;
  grant select on all tables in schema public to anon;
  grant all on all tables in schema public to authenticated;
`)
console.log('✓ migration applied')

const U1 = '11111111-1111-1111-1111-111111111111'
const U2 = '22222222-2222-2222-2222-222222222222'
await db.exec(`insert into auth.users (id, email) values ('${U1}', 'org@example.com'), ('${U2}', 'other@example.com')`)
const prof = await db.query(`select display_name from public.profiles where id = '${U1}'`)
console.log('✓ profile trigger:', prof.rows[0].display_name)

async function as (role, uid, sql, params) {
  await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`)
  try {
    return await db.query(sql, params)
  } finally {
    await db.exec('reset role')
  }
}
async function expectFail (label, fn) {
  try {
    await fn()
  } catch {
    console.log('✓ blocked:', label)
    return
  }
  console.log('✗ expected failure:', label)
  process.exitCode = 1
}
function assert (cond, label) {
  console.log(cond ? '✓' : '✗', label)
  if (!cond) {
    process.exitCode = 1
  }
}

// Organiser creates a tournament
const t = (await as('authenticated', U1, `insert into public.tournaments (name, sport) values ('Cup', 'padel') returning id, slug, owner_id`)).rows[0]
assert(t.owner_id === U1 && t.slug.length === 10, 'tournament created with owner + slug')
const staff = await db.query(`select role from public.tournament_staff where tournament_id = $1`, [t.id])
assert(staff.rows[0]?.role === 'owner', 'owner auto-added as staff')

// Participants + 4-team knockout with one bye
const ps = (await as('authenticated', U1, `insert into public.participants (tournament_id, name) values ($1,'A'),($1,'B'),($1,'C') returning id`, [t.id])).rows.map(r => r.id)
const stage = (await as('authenticated', U1, `insert into public.stages (tournament_id, name, format) values ($1, 'KO', 'single_elimination') returning id`, [t.id])).rows[0].id
const [m1, m2, f] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()]
await as('authenticated', U1, `
  insert into public.matches (id, tournament_id, stage_id, round, position, home_ids, away_ids, status, result, home_from_match, home_from_outcome, away_from_match, away_from_outcome) values
  ($1, $4, $5, 1, 1, array[$6]::uuid[], '{}', 'finished', 'home', null, null, null, null),
  ($2, $4, $5, 1, 2, array[$7]::uuid[], array[$8]::uuid[], 'scheduled', null, null, null, null, null),
  ($3, $4, $5, 2, 1, '{}', '{}', 'scheduled', null, $1, 'winner', $2, 'winner')`,
[m1, m2, f, t.id, stage, ps[0], ps[1], ps[2]])
let fin = (await db.query(`select home_ids, away_ids from public.matches where id = $1`, [f])).rows[0]
assert(fin.home_ids[0] === ps[0] && fin.away_ids.length === 0, 'bye advanced into final on insert (same statement)')

// Score m2: away (C) wins -> C to final
await as('authenticated', U1, `update public.matches set status='finished', result='away', home_score=0, away_score=2 where id=$1`, [m2])
fin = (await db.query(`select home_ids, away_ids from public.matches where id = $1`, [f])).rows[0]
assert(fin.away_ids[0] === ps[2], 'winner advanced into final after scoring')

// Correction: B actually won
await as('authenticated', U1, `update public.matches set result='home' where id=$1`, [m2])
fin = (await db.query(`select away_ids from public.matches where id = $1`, [f])).rows[0]
assert(fin.away_ids[0] === ps[1], 'corrected result re-advances')

// RLS: anon sees unlisted, cannot write
const anonRead = await as('anon', null, `select count(*)::int n from public.matches where tournament_id=$1`, [t.id])
assert(anonRead.rows[0].n === 3, 'anon can read matches of unlisted tournament')
const anonUpd = await as('anon', null, `update public.matches set home_score=9 where id=$1 returning id`, [m2]).catch(() => ({ rows: [] }))
assert(anonUpd.rows.length === 0, 'anon cannot update matches')

// RLS: other user cannot write, referee can score but not delete
const otherUpd = await as('authenticated', U2, `update public.matches set home_score=9 where id=$1 returning id`, [m2])
assert(otherUpd.rows.length === 0, 'non-staff user cannot update matches')
await expectFail('non-staff cannot add participants', () => as('authenticated', U2, `insert into public.participants (tournament_id, name) values ($1, 'X')`, [t.id]))
await expectFail('non-staff cannot make themselves staff', () => as('authenticated', U2, `insert into public.tournament_staff values ($1, $2, 'admin')`, [t.id, U2]))
await as('authenticated', U1, `insert into public.tournament_staff (tournament_id, user_id, role) values ($1, $2, 'referee')`, [t.id, U2])
const refUpd = await as('authenticated', U2, `update public.matches set home_score=3 where id=$1 returning id`, [m2])
assert(refUpd.rows.length === 1, 'referee can score')
const refDel = await as('authenticated', U2, `delete from public.matches where id=$1 returning id`, [m2])
assert(refDel.rows.length === 0, 'referee cannot delete matches')
const refPart = await as('authenticated', U2, `update public.participants set name='Z' where id=$1 returning id`, [ps[0]])
assert(refPart.rows.length === 0, 'referee cannot edit participants')

// Private tournaments are hidden from anon
await as('authenticated', U1, `update public.tournaments set visibility='private' where id=$1`, [t.id])
const hidden = await as('anon', null, `select count(*)::int n from public.tournaments where id=$1`, [t.id])
const hiddenM = await as('anon', null, `select count(*)::int n from public.matches where tournament_id=$1`, [t.id])
assert(hidden.rows[0].n === 0 && hiddenM.rows[0].n === 0, 'private tournament hidden from anon')
const refSees = await as('authenticated', U2, `select count(*)::int n from public.tournaments where id=$1`, [t.id])
assert(refSees.rows[0].n === 1, 'staff still sees private tournament')

// Owner cannot be removed by an admin
await as('authenticated', U1, `update public.tournament_staff set role='admin' where tournament_id=$1 and user_id=$2`, [t.id, U2])
const kick = await as('authenticated', U2, `delete from public.tournament_staff where tournament_id=$1 and user_id=$2 returning user_id`, [t.id, U1])
assert(kick.rows.length === 0, 'admin cannot remove the owner')

const pub = await db.query(`select tablename from pg_publication_tables where pubname='supabase_realtime' order by 1`)
console.log('✓ realtime tables:', pub.rows.map(r => r.tablename).join(', '))

// ---------------------------------------------------------------------------
// Registration: invites, approval, require accounts, teams
// ---------------------------------------------------------------------------
const [U3, U4, U5, U6] = ['3', '4', '5', '6'].map(d => `${d.repeat(8)}-${d.repeat(4)}-${d.repeat(4)}-${d.repeat(4)}-${d.repeat(12)}`)
await db.exec(`insert into auth.users (id, email) values ('${U3}', 'p3@example.com'), ('${U4}', 'p4@example.com'), ('${U5}', 'p5@example.com'), ('${U6}', 'p6@example.com')`)

async function expectError (label, key, fn) {
  try {
    await fn()
  } catch (error) {
    const ok = error.message === key
    console.log(ok ? '✓' : '✗', `${label} (${error.message})`)
    if (!ok) {
      process.exitCode = 1
    }
    return
  }
  console.log('✗ expected error:', label)
  process.exitCode = 1
}
const rpc = (uid, sql, params) => as(uid ? 'authenticated' : 'anon', uid, sql, params).then(r => r.rows[0])

// Solo tournament, invite only, max 3 entries, accounts required
const solo = (await as('authenticated', U1, `
  insert into public.tournaments (name, sport, status, registration_mode, max_participants, require_account)
  values ('Chess', 'chess', 'registration', 'invite', 3, true) returning id, slug`)).rows[0]

const info = (await rpc(null, `select public.get_join_info($1) j`, [solo.slug])).j
assert(info.reason === 'invite_required' && info.registration.entry_kind === 'player' && info.my_entry === null, 'join info for anon: invite required')
await expectError('join without code', 'invite_required', () => rpc(U2, `select public.join_tournament($1)`, [solo.slug]))
await expectError('join with wrong code', 'invalid_code', () => rpc(U2, `select public.join_tournament($1, 'NOPE')`, [solo.slug]))
await expectError('anon cannot join', 'not_signed_in', () => rpc(null, `select public.join_tournament($1, 'NOPE')`, [solo.slug]).catch(error => {
  // anon has no execute grant at all: treat permission denied as the same outcome
  throw new Error(error.code === '42501' ? 'not_signed_in' : error.message)
}))

const inv = (await as('authenticated', U1, `insert into public.tournament_invites (tournament_id, max_uses) values ($1, 2) returning code`, [solo.id])).rows[0]
assert(/^[A-HJKMNP-Z2-9]{10}$/.test(inv.code), `invite code format (${inv.code})`)
const peek = await as('authenticated', U2, `select code from public.tournament_invites where tournament_id = $1`, [solo.id])
assert(peek.rows.length === 0, 'players cannot read invite codes')
const infoCode = (await rpc(U2, `select public.get_join_info($1, $2) j`, [solo.slug, inv.code.toLowerCase()])).j
assert(infoCode.code_valid === true && infoCode.reason === null, 'join info accepts a valid code (case-insensitive)')

const p2 = (await rpc(U2, `select public.join_tournament($1, $2) id`, [solo.slug, inv.code.toLowerCase()])).id
const p2row = (await db.query(`select name, registration_status, kind from public.participants where id = $1`, [p2])).rows[0]
assert(p2row.name === 'other' && p2row.registration_status === 'confirmed' && p2row.kind === 'player', 'player joined with profile name, confirmed')
await expectError('join twice', 'already_registered', () => rpc(U2, `select public.join_tournament($1, $2)`, [solo.slug, inv.code]))
await rpc(U3, `select public.join_tournament($1, $2, 'Magnus')`, [solo.slug, inv.code])
await expectError('invite used up (max_uses)', 'invalid_code', () => rpc(U4, `select public.join_tournament($1, $2)`, [solo.slug, inv.code]))
const inv2 = (await as('authenticated', U1, `insert into public.tournament_invites (tournament_id) values ($1) returning code`, [solo.id])).rows[0]
await rpc(U4, `select public.join_tournament($1, $2)`, [solo.slug, inv2.code])
await expectError('tournament full', 'full', () => rpc(U5, `select public.join_tournament($1, $2)`, [solo.slug, inv2.code]))
await expectError('organiser cannot add name-only entries when accounts are required', 'account_required',
  () => as('authenticated', U1, `insert into public.participants (tournament_id, name) values ($1, 'Ghost')`, [solo.id]))

// Approval: pending entries are hidden from the public
await as('authenticated', U1, `update public.tournaments set max_participants = null, require_approval = true where id = $1`, [solo.id])
const p5 = (await rpc(U5, `select public.join_tournament($1, $2) id`, [solo.slug, inv2.code])).id
const seen = async uid => (await as(uid ? 'authenticated' : 'anon', uid, `select count(*)::int n from public.participants where id = $1`, [p5])).rows[0].n
assert(await seen(null) === 0 && await seen(U2) === 0, 'pending entry hidden from public and other players')
assert(await seen(U5) === 1 && await seen(U1) === 1, 'pending entry visible to its player and the organiser')
await as('authenticated', U1, `update public.participants set registration_status = 'confirmed' where id = $1`, [p5])
assert(await seen(null) === 1, 'approved entry is public')

// Players edit and leave their own entry
await rpc(U2, `select public.update_my_entry($1, 'Hikaru', '{"rating": 2800}')`, [p2])
const renamed = (await db.query(`select name, meta from public.participants where id = $1`, [p2])).rows[0]
assert(renamed.name === 'Hikaru' && renamed.meta.rating === 2800, 'player renames their entry')
await expectError('cannot edit someone else\'s entry', 'not_a_member', () => rpc(U3, `select public.update_my_entry($1, 'Hacked')`, [p2]))
await rpc(U5, `select public.leave_entry($1)`, [solo.id])
assert((await db.query(`select count(*)::int n from public.participants where id = $1`, [p5])).rows[0].n === 0, 'solo entry deleted when its player leaves')

// Once the tournament is live nobody joins or leaves
await as('authenticated', U1, `update public.tournaments set status = 'live' where id = $1`, [solo.id])
await expectError('join after start', 'registration_closed', () => rpc(U6, `select public.join_tournament($1, $2)`, [solo.slug, inv2.code]))
await expectError('leave after start', 'registration_closed', () => rpc(U2, `select public.leave_entry($1)`, [solo.id]))

// Private tournament: hidden without a code, visible to its players
await as('authenticated', U1, `update public.tournaments set visibility = 'private' where id = $1`, [solo.id])
assert((await rpc(null, `select public.get_join_info($1) j`, [solo.slug])).j === null, 'private tournament: no join info without code')
assert((await rpc(U6, `select public.get_join_info($1, $2) j`, [solo.slug, inv2.code])).j?.tournament.name === 'Chess', 'private tournament: join info with valid code')
assert((await as('authenticated', U3, `select count(*)::int n from public.tournaments where id = $1`, [solo.id])).rows[0].n === 1, 'private tournament visible to its players')

// Pairs, open registration
const pad = (await as('authenticated', U1, `
  insert into public.tournaments (name, sport, status, registration_mode, entry_kind)
  values ('Padel', 'padel', 'registration', 'open', 'pair') returning id, slug`)).rows[0]
await expectError('solo join in a pair tournament', 'wrong_entry_kind', () => rpc(U2, `select public.join_tournament($1)`, [pad.slug]))
await expectError('team needs a name', 'name_required', () => rpc(U2, `select public.create_team($1, '  ')`, [pad.slug]))
const smash = (await rpc(U2, `select public.create_team($1, 'Smash') r`, [pad.slug])).r
assert(/^[A-HJKMNP-Z2-9]{10}$/.test(smash.team_code), 'team created with a team code')
const codeFor = async uid => (await as('authenticated', uid, `select code from public.participant_codes where participant_id = $1`, [smash.participant_id])).rows.length
assert(await codeFor(U2) === 1 && await codeFor(U1) === 1 && await codeFor(U3) === 0, 'team code visible to members and organisers only')
await rpc(U3, `select public.join_team($1)`, [smash.team_code.toLowerCase()])
await expectError('pair already complete', 'team_full', () => rpc(U4, `select public.join_team($1)`, [smash.team_code]))
await expectError('unknown team code', 'team_not_found', () => rpc(U4, `select public.join_team('ZZZZZZZZZZ')`))
const lob = (await rpc(U4, `select public.create_team($1, 'Lob') r`, [pad.slug])).r
await expectError('picking a team needs the team list', 'team_not_found', () => rpc(U5, `select public.join_team(participant_id => $1)`, [lob.participant_id]))
await as('authenticated', U1, `update public.tournaments set show_team_list = true where id = $1`, [pad.id])
const teams = (await rpc(U5, `select public.get_join_info($1) j`, [pad.slug])).j.teams
assert(teams.length === 1 && teams[0].name === 'Lob' && teams[0].members === 1, 'team list shows teams with free spots only')
await rpc(U5, `select public.join_team(participant_id => $1)`, [lob.participant_id])
const mine = (await rpc(U5, `select public.get_join_info($1) j`, [pad.slug])).j.my_entry
assert(mine.name === 'Lob' && mine.members.length === 2 && mine.team_code === lob.team_code, 'my entry lists teammates and team code')

// Leaving: entry survives until the last member leaves
await rpc(U3, `select public.leave_entry($1)`, [pad.id])
assert((await db.query(`select count(*)::int n from public.participant_members where participant_id = $1`, [smash.participant_id])).rows[0].n === 1, 'team keeps its other member')
await rpc(U2, `select public.leave_entry($1)`, [pad.id])
assert((await db.query(`select count(*)::int n from public.participants where id = $1`, [smash.participant_id])).rows[0].n === 0, 'team deleted with its last member')

// Rejected teams: hidden, cannot be joined or left
const drop = (await rpc(U6, `select public.create_team($1, 'Drop') r`, [pad.slug])).r
await as('authenticated', U1, `update public.participants set registration_status = 'rejected' where id = $1`, [drop.participant_id])
await expectError('cannot join a rejected team', 'team_rejected', () => rpc(U2, `select public.join_team($1)`, [drop.team_code]))
await expectError('cannot leave a rejected team', 'team_rejected', () => rpc(U6, `select public.leave_entry($1)`, [pad.id]))

// Organisers move players between teams; players cannot
const moved = await as('authenticated', U1, `update public.participant_members set participant_id = $1 where user_id = $2 and tournament_id = $3 returning user_id`, [drop.participant_id, U5, pad.id])
assert(moved.rows.length === 1, 'organiser moves a player to another team')
const sneaky = await as('authenticated', U5, `update public.participant_members set participant_id = $1 where user_id = $2 returning user_id`, [lob.participant_id, U5])
assert(sneaky.rows.length === 0, 'players cannot move themselves between teams')
await expectFail('players cannot insert member rows directly', () => as('authenticated', U2, `insert into public.participant_members (participant_id, tournament_id, user_id, display_name) values ($1, $2, $3, 'x')`, [lob.participant_id, pad.id, U2]))
await expectFail('internal functions are not callable', () => as('authenticated', U2, `select public.registration_target($1, null, 'skip')`, [pad.id]))

// Team preview from a team code
const lobInfo = (await rpc(null, `select public.get_team_invite($1) j`, [lob.team_code.toLowerCase()])).j
assert(lobInfo.name === 'Lob' && lobInfo.tournament_slug === pad.slug && lobInfo.max_members === 2 && lobInfo.members.length === 1, 'team preview from a team code')
assert((await rpc(null, `select public.get_team_invite('NOPENOPE') j`)).j === null, 'unknown team code: no preview')

// Profile name is the player's name everywhere
await as('authenticated', U3, `update public.profiles set display_name = 'Carlsen' where id = $1`, [U3])
const soloName = (await db.query(`select p.name, m.display_name from public.participant_members m join public.participants p on p.id = m.participant_id where m.user_id = $1 and m.tournament_id = $2`, [U3, solo.id])).rows[0]
assert(soloName.name === 'Carlsen' && soloName.display_name === 'Carlsen', 'profile rename updates solo entry and member name')
await as('authenticated', U4, `update public.profiles set display_name = 'Lobster' where id = $1`, [U4])
const teamRow = (await db.query(`select p.name, m.display_name from public.participant_members m join public.participants p on p.id = m.participant_id where m.user_id = $1 and m.tournament_id = $2`, [U4, pad.id])).rows[0]
assert(teamRow.name === 'Lob' && teamRow.display_name === 'Lobster', 'profile rename keeps the team name, updates the member name')
const hijack = await as('authenticated', U2, `update public.profiles set display_name = 'Hacked' where id = $1 returning id`, [U3])
assert(hijack.rows.length === 0, 'players cannot rename someone else')

// Avatars: everyone writes only in their own folder
const bucket = (await db.query(`select public, file_size_limit from storage.buckets where id = 'avatars'`)).rows[0]
assert(bucket?.public === true && Number(bucket.file_size_limit) === 1_048_576, 'public avatars bucket with a size limit')
await as('authenticated', U3, `insert into storage.objects (bucket_id, name) values ('avatars', $1)`, [`${U3}/1.webp`])
assert((await as('authenticated', U3, `select name from storage.objects where bucket_id = 'avatars'`)).rows.length === 1, 'user uploads an avatar to their own folder')
await expectFail('cannot upload into someone else\'s avatar folder', () => as('authenticated', U2, `insert into storage.objects (bucket_id, name) values ('avatars', $1)`, [`${U3}/2.webp`]))
await expectFail('anonymous visitors cannot upload avatars', () => as('anon', null, `insert into storage.objects (bucket_id, name) values ('avatars', $1)`, [`${U3}/3.webp`]))
const wiped = await as('authenticated', U2, `delete from storage.objects where bucket_id = 'avatars' and name like $1 returning id`, [`${U3}/%`])
assert(wiped.rows.length === 0, 'cannot delete someone else\'s avatar')
const own = await as('authenticated', U3, `delete from storage.objects where bucket_id = 'avatars' and name like $1 returning id`, [`${U3}/%`])
assert(own.rows.length === 1, 'user deletes their own avatar')

// A solo player's entry shows their profile photo; teams do not
const avatarOf = async (uid, tid) => (await db.query(`select p.avatar_url from public.participants p join public.participant_members m on m.participant_id = p.id where m.user_id = $1 and m.tournament_id = $2`, [uid, tid])).rows[0]?.avatar_url ?? null
const ownPic = uid => `https://x.supabase.co/storage/v1/object/public/avatars/${uid}/1.webp`
await as('authenticated', U3, `update public.profiles set avatar_url = $1 where id = $2`, [ownPic(U3), U3])
assert(await avatarOf(U3, solo.id) === ownPic(U3), 'solo entry gets the player\'s photo')
await as('authenticated', U3, `update public.profiles set avatar_url = 'https://evil.example/pixel.png' where id = $1`, [U3])
assert(await avatarOf(U3, solo.id) === null, 'foreign picture URLs are not copied to entries')
await as('authenticated', U3, `update public.profiles set avatar_url = $1 where id = $2`, [ownPic(U2), U3])
assert(await avatarOf(U3, solo.id) === null, 'someone else\'s avatar file is not copied to entries')
await as('authenticated', U3, `update public.profiles set avatar_url = $1 where id = $2`, [ownPic(U3), U3])
await as('authenticated', U1, `update public.participants set avatar_url = 'https://evil.example/x.png' where id = (select participant_id from public.participant_members where user_id = $1 and tournament_id = $2)`, [U3, solo.id])
assert(await avatarOf(U3, solo.id) === ownPic(U3), 'organisers cannot set an entry photo by hand')
await as('authenticated', U3, `update public.profiles set avatar_url = null where id = $1`, [U3])
assert(await avatarOf(U3, solo.id) === null, 'removing the photo clears it on entries')
await as('authenticated', U4, `update public.profiles set avatar_url = $1 where id = $2`, [ownPic(U4), U4])
assert(await avatarOf(U4, pad.id) === null, 'team entries keep no photo')
const U7 = '77777777-7777-7777-7777-777777777777'
await db.exec(`insert into auth.users (id, email) values ('${U7}', 'p7@example.com')`)
await as('authenticated', U7, `update public.profiles set avatar_url = $1 where id = $2`, [ownPic(U7), U7])
const open = (await as('authenticated', U1, `insert into public.tournaments (name, sport, status, registration_mode, require_account) values ('Open', 'chess', 'registration', 'open', true) returning id, slug`)).rows[0]
await rpc(U7, `select public.join_tournament($1)`, [open.slug])
assert(await avatarOf(U7, open.id) === ownPic(U7), 'a player with a photo joins: the entry shows it')
