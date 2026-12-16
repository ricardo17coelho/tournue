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
