/**
 * Database types for supabase-js.
 *
 * Hand-written to match supabase/migrations. Once a Supabase instance is
 * running, replace with generated types: `pnpm db:types`.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Enums = {
  tournament_status: 'draft' | 'registration' | 'live' | 'finished' | 'archived'
  tournament_visibility: 'public' | 'unlisted' | 'private'
  tournament_mode: 'physical' | 'online' | 'hybrid'
  staff_role: 'owner' | 'admin' | 'referee'
  participant_kind: 'player' | 'pair' | 'team'
  stage_format: 'round_robin' | 'single_elimination' | 'double_elimination' | 'swiss' | 'americano' | 'mexicano'
  match_status: 'scheduled' | 'live' | 'finished' | 'cancelled'
  match_result: 'home' | 'away' | 'draw'
  advance_outcome: 'winner' | 'loser'
}

/** Insert type: columns in `Optional` may be omitted (they have defaults). */
type Table<Row, Optional extends keyof Row> = {
  Row: Row
  Insert: Omit<Row, Optional> & Partial<Pick<Row, Optional>>
  Update: Partial<Row>
  Relationships: []
}

export type ProfileRow = {
  id: string
  display_name: string
  avatar_url: string | null
  locale: string | null
  created_at: string
  updated_at: string
}

export type TournamentRow = {
  id: string
  owner_id: string
  slug: string
  name: string
  description: string | null
  sport: string
  mode: Enums['tournament_mode']
  status: Enums['tournament_status']
  visibility: Enums['tournament_visibility']
  starts_at: string | null
  ends_at: string | null
  location: string | null
  timezone: string
  settings: Json
  created_at: string
  updated_at: string
}

export type StaffRow = {
  tournament_id: string
  user_id: string
  role: Enums['staff_role']
  created_at: string
}

export type ParticipantRow = {
  id: string
  tournament_id: string
  name: string
  kind: Enums['participant_kind']
  user_id: string | null
  seed: number | null
  members: string[]
  meta: Json
  checked_in: boolean
  created_at: string
  updated_at: string
}

export type LocationRow = {
  id: string
  tournament_id: string
  name: string
  position: number
  created_at: string
}

export type StageRow = {
  id: string
  tournament_id: string
  name: string
  position: number
  format: Enums['stage_format']
  settings: Json
  created_at: string
  updated_at: string
}

export type StageGroupRow = {
  id: string
  tournament_id: string
  stage_id: string
  name: string
  position: number
}

export type StageEntryRow = {
  tournament_id: string
  stage_id: string
  group_id: string | null
  participant_id: string
  seed: number | null
}

export type MatchRow = {
  id: string
  tournament_id: string
  stage_id: string
  group_id: string | null
  round: number
  position: number
  bracket: string | null
  home_ids: string[]
  away_ids: string[]
  home_label: string | null
  away_label: string | null
  home_from_match: string | null
  home_from_outcome: Enums['advance_outcome'] | null
  away_from_match: string | null
  away_from_outcome: Enums['advance_outcome'] | null
  location_id: string | null
  scheduled_at: string | null
  status: Enums['match_status']
  score: Json
  home_score: number | null
  away_score: number | null
  result: Enums['match_result'] | null
  updated_by: string | null
  created_at: string
  updated_at: string
}

export type Database = {
  __InternalSupabase: { PostgrestVersion: '13' }
  public: {
    Tables: {
      profiles: Table<ProfileRow, 'display_name' | 'avatar_url' | 'locale' | 'created_at' | 'updated_at'>
      tournaments: Table<TournamentRow,
      'id' | 'owner_id' | 'slug' | 'description' | 'mode' | 'status' | 'visibility' | 'starts_at' | 'ends_at'
      | 'location' | 'timezone' | 'settings' | 'created_at' | 'updated_at'>
      tournament_staff: Table<StaffRow, 'created_at'>
      participants: Table<ParticipantRow,
        'id' | 'kind' | 'user_id' | 'seed' | 'members' | 'meta' | 'checked_in' | 'created_at' | 'updated_at'>
      locations: Table<LocationRow, 'id' | 'position' | 'created_at'>
      stages: Table<StageRow, 'id' | 'position' | 'settings' | 'created_at' | 'updated_at'>
      stage_groups: Table<StageGroupRow, 'id' | 'position'>
      stage_entries: Table<StageEntryRow, 'group_id' | 'seed'>
      matches: Table<MatchRow,
      'id' | 'group_id' | 'position' | 'bracket' | 'home_ids' | 'away_ids' | 'home_label' | 'away_label'
      | 'home_from_match' | 'home_from_outcome' | 'away_from_match' | 'away_from_outcome' | 'location_id'
      | 'scheduled_at' | 'status' | 'score' | 'home_score' | 'away_score' | 'result' | 'updated_by'
      | 'created_at' | 'updated_at'>
    }
    Views: { [_ in never]: never }
    Functions: {
      can_manage_tournament: { Args: { tid: string }, Returns: boolean }
      can_score_tournament: { Args: { tid: string }, Returns: boolean }
      can_view_tournament: { Args: { tid: string }, Returns: boolean }
    }
    Enums: Enums
    CompositeTypes: { [_ in never]: never }
  }
}
