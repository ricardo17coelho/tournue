# Tournue

**Live tournaments for any sport.** Create a tournament, enter scores from the pitch, court or console, and everyone follows standings and brackets in real time, on their phone or on a big screen at the venue.

Successor of two earlier proofs of concept, **FiTu** (Vue + Supabase) and the first **Tournue** (Vue + Firebase). This version starts fresh on current versions; the ideas worth keeping were carried over: the round-robin rotation, Vuetify setup and the de/en locales.

## Stack

| | |
|---|---|
| UI | Vue 3.5, Vuetify 4, Vue Router 5 (file-based, typed routes), Pinia 4, vue-i18n 11 |
| Build | Vite 8, TypeScript 6.0 (TS 7 is not yet supported by vue-tsc/Volar or typescript-eslint), pnpm |
| Backend | Supabase: Postgres + Row Level Security, Auth (magic link / password), Realtime (Postgres changes + Presence) |
| Quality | Vitest 5, ESLint 10 (`eslint-config-vuetify`), PGlite for database tests |

## Getting started

```sh
pnpm install
cp .env.example .env.local
```

**Option A: local Supabase** (needs Docker or Podman):

```sh
pnpm db:start        # prints the API URL and publishable (anon) key → put them in .env.local
pnpm db:reset        # applies supabase/migrations
pnpm dev             # http://localhost:3000
```

**Option B: Supabase cloud:** create a project, run `pnpm exec supabase login`, `pnpm exec supabase link --project-ref <ref>` and `pnpm db:push`, and put the project URL and *publishable* key in `.env.local`. In *Auth → URL configuration* add `http://localhost:3000/auth/callback` (and your production URL) to the redirect URLs.

> Only the publishable key ever goes to the browser. The service-role/secret key must never be in a `VITE_` variable; all authorisation is enforced by RLS.

### Scripts

| | |
|---|---|
| `pnpm dev` | dev server |
| `pnpm build` | type-check + production build |
| `pnpm test` | engine unit tests (watch) |
| `pnpm test:db` | schema, triggers and RLS tests against in-process Postgres (no Docker needed) |
| `pnpm test:run` | all tests once |
| `pnpm lint` / `lint:fix` | ESLint |
| `pnpm db:push` | apply migrations to the **linked cloud project** (the CLI targets the local stack unless `--remote` is passed) |
| `pnpm db:types` / `db:types:remote` | regenerate `src/lib/database.types.ts` from the local / linked database |

## Architecture

```
src/
  engine/          Pure TypeScript, no Vue, no Supabase: sport presets, fixture
                   generators, score evaluation, standings. Fully unit-tested.
  lib/             Supabase client, DB types, settings helpers, icons
  services/        Writes: create tournaments, add participants, persist stages, save scores
  composables/
    useLiveTournament   Loads a tournament and keeps it in sync over ONE realtime channel
    useStageViews       Derived data per stage (standings per group, rounds, ...)
  components/      MatchCard, ScoreDialog, StandingsTable, BracketView, panels...
  pages/           File-based routes (see below)
supabase/
  migrations/      Schema, RLS, triggers, realtime publication
  tests/           Database tests (PGlite)
```

### Routes

| Route | Who | What |
|---|---|---|
| `/` | everyone | Landing |
| `/auth/sign-in` | everyone | Magic link or password |
| `/dashboard` | signed in | My tournaments |
| `/tournaments/new` | signed in | Create: sport, mode, visibility, scoring |
| `/tournaments/:id` | staff | Participants, stages, score entry, share |
| `/t/:slug` | **anyone with the link** | Live page: live matches, standings, brackets |
| `/t/:slug/screen` | anyone | Big-screen / TV mode with QR code |

### Realtime

Every tournament-owned table carries `tournament_id`, so one channel per tournament subscribes to all of them with `tournament_id=eq.<id>`. RLS also applies to Realtime: viewers only receive rows they are allowed to read. Presence on the same channel counts live viewers. After a reconnect the composable refetches, so no change is missed.

### Data model

`tournaments` → `participants`, `locations` (courts, pitches, consoles), `stages` → `stage_groups`, `stage_entries`, `matches`.

- **Sides are arrays** (`home_ids`, `away_ids`): one model for 1v1 (EA FC), fixed teams (football), fixed pairs (padel) and rotating partners (Americano).
- **Scores**: sport-specific detail in `score` (e.g. `{"sets": [[6,4],[3,6],[10,8]]}`), normalised totals in `home_score`/`away_score`, outcome in `result`.
- **Brackets advance in the database**: `home_from_match` + `home_from_outcome` wire a slot to a previous match; the `advance_bracket` trigger moves the winner/loser on every result, correction, and bye.
- **Roles**: `tournament_staff` with `owner` / `admin` (manage everything) / `referee` (score matches only).
- **Visibility**: `public`, `unlisted` (link only, default), `private` (staff only).

### Sports and formats

Sport presets (`src/engine/sports.ts`) define scoring (`score` | `sets` | `outcome`), whether draws exist, points per result, tiebreakers, available formats and the name of the playing location. A tournament can override points and best-of.

Football, futsal, football video games (EA FC / eFootball), padel, tennis, table tennis, badminton, volleyball, basketball, handball, floorball, darts, chess, esports, other.

| Format | Status |
|---|---|
| Round robin / groups (snake-seeded, n legs) | ✅ |
| Single elimination (seeded, byes, 3rd place) | ✅ |
| Swiss (no rematches, generated round by round) | ✅ |
| Americano (everyone partners everyone once) | ✅ |
| Mexicano (next round drawn from ranking) | ✅ |
| Double elimination | ⏳ schema ready, generator missing |

Tiebreakers: points, head-to-head (mini-table), difference, scored, wins, Buchholz.

## Player registration

Organisers choose who can join (closed, invite codes or open link), what one entry is (player, pair or team with min/max size), a maximum number of entries, approval and "accounts required". Players join at `/t/<slug>/join` with their own account; for pairs and teams the first player creates the team and teammates join with the team link. All rules are enforced in Postgres by security-definer functions (`join_tournament`, `create_team`, `join_team`, `leave_entry`, ...) that raise stable error keys translated in the client; see `supabase/migrations/20261217120000_registration.sql`.

## Roadmap

1. **Groups → knockout**: create a knockout stage from the qualifiers of a group stage (1A vs 2B, ...).
2. **Double elimination** generator.
3. **Scheduler**: assign courts and kick-off times automatically from `locations` and match duration.
4. **Invite staff** by email (needs an RPC / Edge Function to resolve users).
5. **Check-in** on match day (uses `checked_in`); email invitations and Google / Apple sign-in for players.
6. **Online tournaments**: players report their own scores, the opponent confirms.
7. Swiss: award bye points and track who had a bye.
8. Public tournament directory; organiser branding (logo, colours, sponsors on the big screen).
9. PWA + offline score entry; push notifications ("your match is next on court 3").
10. More locales (fr, it); split the main bundle.
