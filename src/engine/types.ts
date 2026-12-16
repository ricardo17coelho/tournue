/** Domain types shared by the format engine. Pure TS: no Vue, no Supabase. */

export type ParticipantKind = 'player' | 'pair' | 'team'

export type StageFormat
  = | 'round_robin'
    | 'single_elimination'
    | 'double_elimination'
    | 'swiss'
    | 'americano'
    | 'mexicano'

export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'cancelled'
export type MatchResult = 'home' | 'away' | 'draw'
export type AdvanceOutcome = 'winner' | 'loser'

/** Reference to the match a side is fed from (bracket wiring). */
export interface SideSource {
  key: string
  outcome: AdvanceOutcome
}

/**
 * A match produced by a generator, before it is persisted.
 * `key` is local to the generated plan; the app maps it to a UUID.
 */
export interface PlannedMatch {
  key: string
  round: number
  position: number
  group?: number
  bracket?: 'winners' | 'losers' | 'final' | 'third_place'
  home: string[]
  away: string[]
  homeFrom?: SideSource
  awayFrom?: SideSource
  /** Exactly one side is empty in round 1 of a bracket: the present side advances automatically. */
  bye?: boolean
}

/** Minimal match shape needed to compute standings. */
export interface ScoredMatch {
  homeIds: string[]
  awayIds: string[]
  status: MatchStatus
  result: MatchResult | null
  homeScore: number | null
  awayScore: number | null
}

export type Tiebreaker
  = | 'points'
    | 'head_to_head'
    | 'difference'
    | 'scored'
    | 'wins'
    | 'buchholz'

export type PointsTable = {
  win: number
  draw: number
  loss: number
}

export interface StandingRow {
  id: string
  rank: number
  played: number
  won: number
  drawn: number
  lost: number
  scored: number
  conceded: number
  difference: number
  points: number
  buchholz: number
}
