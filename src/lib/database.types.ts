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
  registration_mode: 'closed' | 'invite' | 'open'
  registration_status: 'pending' | 'confirmed' | 'rejected'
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
  registration_mode: Enums['registration_mode']
  entry_kind: Enums['participant_kind']
  require_approval: boolean
  require_account: boolean
  show_team_list: boolean
  max_participants: number | null
  team_min_size: number
  team_max_size: number | null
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
  registration_status: Enums['registration_status']
  seed: number | null
  members: string[]
  meta: Json
  checked_in: boolean
  /** Solo players: the photo from their profile (kept in sync by the database) */
  avatar_url: string | null
  created_at: string
  updated_at: string
}

/** An account that belongs to an entry (solo: one member, pair/team: several). */
export type ParticipantMemberRow = {
  participant_id: string
  tournament_id: string
  user_id: string
  display_name: string
  joined_at: string
}

/** Secret code teammates use to join a team (members and organisers only). */
export type ParticipantCodeRow = {
  participant_id: string
  tournament_id: string
  code: string
  created_at: string
}

/** Tournament invite code for registration_mode = 'invite' (organisers only). */
export type TournamentInviteRow = {
  id: string
  tournament_id: string
  code: string
  created_by: string | null
  expires_at: string | null
  max_uses: number | null
  uses: number
  revoked: boolean
  created_at: string
}

/** Stable error keys raised by the registration functions (translate in the client). */
export type RegistrationError
  = | 'not_signed_in' | 'not_found' | 'registration_closed' | 'invite_required' | 'invalid_code'
    | 'already_registered' | 'full' | 'wrong_entry_kind' | 'name_required' | 'invalid_meta'
    | 'team_not_found' | 'team_full' | 'team_rejected' | 'not_a_member' | 'account_required'

/** Result of `get_join_info` (null when not found or private without access). */
export type JoinInfo = {
  tournament: Pick<TournamentRow, 'id' | 'slug' | 'name' | 'description' | 'sport' | 'mode' | 'status' | 'starts_at' | 'location'>
  registration: {
    mode: Enums['registration_mode']
    entry_kind: Enums['participant_kind']
    min_members: number
    max_members: number | null
    require_approval: boolean
    require_account: boolean
    show_team_list: boolean
    max_participants: number | null
    entries: number
    full: boolean
  }
  /** null unless the tournament is invite-only and a code was given */
  code_valid: boolean | null
  /** why a new entry cannot be created right now (null = it can) */
  reason: 'registration_closed' | 'invite_required' | 'invalid_code' | null
  my_entry: {
    participant_id: string
    name: string
    kind: Enums['participant_kind']
    status: Enums['registration_status']
    team_code: string | null
    members: { user_id: string, display_name: string }[]
  } | null
  /** open teams with free spots, only when the organiser shows the team list */
  teams: { participant_id: string, name: string, members: number }[] | null
}

/** Result of `get_team_invite` (null when the team code is unknown). */
export type TeamInvite = {
  participant_id: string
  tournament_slug: string
  name: string
  status: Enums['registration_status']
  members: string[]
  min_members: number
  max_members: number | null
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
      | 'location' | 'timezone' | 'settings' | 'registration_mode' | 'entry_kind' | 'require_approval'
      | 'require_account' | 'show_team_list' | 'max_participants' | 'team_min_size' | 'team_max_size'
      | 'created_at' | 'updated_at'>
      tournament_staff: Table<StaffRow, 'created_at'>
      participants: Table<ParticipantRow,
        'id' | 'kind' | 'registration_status' | 'seed' | 'members' | 'meta' | 'checked_in' | 'avatar_url' | 'created_at' | 'updated_at'>
      participant_members: Table<ParticipantMemberRow, 'joined_at'>
      participant_codes: Table<ParticipantCodeRow, 'code' | 'created_at'>
      tournament_invites: Table<TournamentInviteRow,
        'id' | 'code' | 'created_by' | 'expires_at' | 'max_uses' | 'uses' | 'revoked' | 'created_at'>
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
      can_view_participant: { Args: { pid: string }, Returns: boolean }
      is_tournament_member: { Args: { tid: string }, Returns: boolean }
      is_entry_member: { Args: { pid: string }, Returns: boolean }
      gen_code: { Args: { len?: number }, Returns: string }
      get_team_invite: { Args: { team_code: string }, Returns: TeamInvite | null }
      get_join_info: { Args: { slug: string, code?: string | null }, Returns: JoinInfo | null }
      join_tournament: { Args: { slug: string, code?: string | null, name?: string | null, meta?: Json }, Returns: string }
      create_team: {
        Args: { slug: string, team_name: string, code?: string | null, display_name?: string | null, meta?: Json }
        Returns: { participant_id: string, team_code: string }
      }
      join_team: {
        Args: { team_code?: string | null, participant_id?: string | null, code?: string | null, display_name?: string | null }
        Returns: string
      }
      leave_entry: { Args: { tournament_id: string }, Returns: undefined }
      update_my_entry: {
        Args: { participant_id: string, name?: string | null, meta?: Json | null, display_name?: string | null }
        Returns: undefined
      }
    }
    Enums: Enums
    CompositeTypes: { [_ in never]: never }
  }
}
