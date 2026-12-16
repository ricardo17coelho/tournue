import type { EvaluatedScore, PlannedMatch, ScoredMatch, SetScores, StageFormat } from '@/engine'
import type { Database, MatchRow, ParticipantRow, StageRow, TournamentRow } from '@/lib/database.types'
import type { StageSettings } from '@/lib/settings'
import {
  americano,
  computeStandings,
  mexicanoRound,
  roundRobin,
  singleElimination,
  snakeGroups,
  swissRound,
} from '@/engine'
import { effectiveRules, isIndividualPointsFormat, stageSettings } from '@/lib/settings'
import { supabase } from '@/lib/supabase'

type Insert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']

function unwrap<T> ({ data, error }: { data: T, error: { message: string } | null }): NonNullable<T> {
  if (error) {
    throw new Error(error.message)
  }
  return data as NonNullable<T>
}

// ---------------------------------------------------------------------------
// Tournaments
// ---------------------------------------------------------------------------

export async function createTournament (input: Insert<'tournaments'>): Promise<TournamentRow> {
  return unwrap(await supabase.from('tournaments').insert(input).select().single())
}

export async function updateTournament (id: string, patch: Database['public']['Tables']['tournaments']['Update']) {
  unwrap(await supabase.from('tournaments').update(patch).eq('id', id))
}

export async function deleteTournament (id: string) {
  unwrap(await supabase.from('tournaments').delete().eq('id', id))
}

/** Tournaments where the current user is staff. */
export async function myTournaments (userId: string): Promise<TournamentRow[]> {
  const staff = unwrap(await supabase.from('tournament_staff').select('tournament_id').eq('user_id', userId))
  const ids = staff.map(s => s.tournament_id)
  if (ids.length === 0) {
    return []
  }
  return unwrap(await supabase.from('tournaments').select('*').in('id', ids).order('created_at', { ascending: false }))
}

// ---------------------------------------------------------------------------
// Participants & locations
// ---------------------------------------------------------------------------

export async function addParticipants (tournamentId: string, names: string[], kind: ParticipantRow['kind'], firstSeed = 1) {
  const rows = names
    .map(n => n.trim())
    .filter(Boolean)
    .map((name, i) => ({ tournament_id: tournamentId, name, kind, seed: firstSeed + i }))
  if (rows.length > 0) {
    unwrap(await supabase.from('participants').insert(rows))
  }
}

export async function updateParticipant (id: string, patch: Database['public']['Tables']['participants']['Update']) {
  unwrap(await supabase.from('participants').update(patch).eq('id', id))
}

export async function removeParticipant (id: string) {
  unwrap(await supabase.from('participants').delete().eq('id', id))
}

export async function addLocations (tournamentId: string, names: string[], startPosition = 0) {
  const rows = names.map((name, i) => ({ tournament_id: tournamentId, name, position: startPosition + i }))
  if (rows.length > 0) {
    unwrap(await supabase.from('locations').insert(rows))
  }
}

export async function removeLocation (id: string) {
  unwrap(await supabase.from('locations').delete().eq('id', id))
}

// ---------------------------------------------------------------------------
// Stages: plan -> persist
// ---------------------------------------------------------------------------

export interface StagePlanInput {
  format: StageFormat
  /** Participant ids in seed order (best first). */
  participantIds: string[]
  settings: StageSettings
}

export interface StagePlan {
  groups: string[][]
  matches: PlannedMatch[]
}

/** Pure: compute what a new stage would look like. Used for preview and persist. */
export function planStage ({ format, participantIds, settings }: StagePlanInput): StagePlan {
  switch (format) {
    case 'round_robin': {
      const groups = snakeGroups(participantIds, settings.groups ?? 1)
      return {
        groups,
        matches: groups.flatMap((g, i) => roundRobin(g, { legs: settings.legs ?? 1, group: i })),
      }
    }
    case 'single_elimination': {
      return { groups: [], matches: singleElimination(participantIds, { thirdPlace: settings.thirdPlace }) }
    }
    case 'swiss': {
      return { groups: [], matches: swissRound({ ranked: participantIds, played: [], round: 1 }).matches }
    }
    case 'americano': {
      return { groups: [], matches: americano(participantIds) }
    }
    case 'mexicano': {
      return { groups: [], matches: mexicanoRound(participantIds, 1) }
    }
    case 'double_elimination': {
      throw new Error('Double elimination is not implemented yet')
    }
  }
}

const groupName = (i: number) => String.fromCodePoint(65 + i) // A, B, C, ...

/** Persist planned matches; local keys become UUIDs so bracket wiring can be inserted in one statement. */
function toMatchRows (tournamentId: string, stageId: string, planned: PlannedMatch[], groupIds: string[]): Insert<'matches'>[] {
  const ids = new Map(planned.map(m => [m.key, crypto.randomUUID()]))
  return planned.map(m => {
    const byeResult = m.bye ? (m.home.length > 0 ? 'home' : 'away') : null
    return {
      id: ids.get(m.key),
      tournament_id: tournamentId,
      stage_id: stageId,
      group_id: m.group === undefined ? null : groupIds[m.group] ?? null,
      round: m.round,
      position: m.position,
      bracket: m.bracket ?? null,
      home_ids: m.home,
      away_ids: m.away,
      home_from_match: m.homeFrom ? ids.get(m.homeFrom.key) ?? null : null,
      home_from_outcome: m.homeFrom?.outcome ?? null,
      away_from_match: m.awayFrom ? ids.get(m.awayFrom.key) ?? null : null,
      away_from_outcome: m.awayFrom?.outcome ?? null,
      // Byes are finished on creation; the DB trigger advances the present side.
      status: byeResult ? 'finished' : 'scheduled',
      result: byeResult,
    }
  })
}

const FORMAT_NAMES: Record<StageFormat, string> = {
  round_robin: 'Group stage',
  single_elimination: 'Knockout',
  double_elimination: 'Double elimination',
  swiss: 'Swiss',
  americano: 'Americano',
  mexicano: 'Mexicano',
}

export async function createStage (tournamentId: string, input: StagePlanInput & { name?: string, position: number }) {
  const plan = planStage(input)

  const stage = unwrap(await supabase.from('stages').insert({
    tournament_id: tournamentId,
    name: input.name || FORMAT_NAMES[input.format],
    position: input.position,
    format: input.format,
    settings: { ...input.settings },
  }).select().single())

  let groupIds: string[] = []
  if (plan.groups.length > 0) {
    const groups = unwrap(await supabase.from('stage_groups').insert(
      plan.groups.map((_, i) => ({ tournament_id: tournamentId, stage_id: stage.id, name: groupName(i), position: i })),
    ).select())
    groupIds = groups.toSorted((a, b) => a.position - b.position).map(g => g.id)
  }

  const entries = input.participantIds.map((participant_id, seed) => {
    const g = plan.groups.findIndex(group => group.includes(participant_id))
    return {
      tournament_id: tournamentId,
      stage_id: stage.id,
      participant_id,
      seed: seed + 1,
      group_id: g === -1 ? null : groupIds[g] ?? null,
    }
  })
  unwrap(await supabase.from('stage_entries').insert(entries))

  if (plan.matches.length > 0) {
    unwrap(await supabase.from('matches').insert(toMatchRows(tournamentId, stage.id, plan.matches, groupIds)))
  }
  return stage
}

export async function deleteStage (id: string) {
  unwrap(await supabase.from('stages').delete().eq('id', id))
}

export function toScored (m: MatchRow): ScoredMatch {
  return {
    homeIds: m.home_ids,
    awayIds: m.away_ids,
    status: m.status,
    result: m.result,
    homeScore: m.home_score,
    awayScore: m.away_score,
  }
}

/** Formats generated round by round (Swiss, Mexicano). */
export const isRoundByRound = (format: StageFormat) => format === 'swiss' || format === 'mexicano'

/**
 * Swiss / Mexicano: pair the next round from the current standings.
 * Only allowed when every match of the stage is finished.
 */
export async function generateNextRound (
  tournament: TournamentRow,
  stage: StageRow,
  stageMatches: MatchRow[],
  participantIds: string[],
) {
  if (stageMatches.some(m => m.status !== 'finished' && m.status !== 'cancelled')) {
    throw new Error('Finish all matches of the current round first')
  }
  const rules = effectiveRules(tournament)
  const individual = isIndividualPointsFormat(stage.format)
  const standings = computeStandings(participantIds, stageMatches.map(m => toScored(m)), individual
    ? { points: { win: 0, draw: 0, loss: 0 }, tiebreakers: ['scored', 'difference'] }
    : { points: rules.points, tiebreakers: rules.tiebreakers })
  const ranked = standings.map(r => r.id)
  const round = Math.max(0, ...stageMatches.map(m => m.round)) + 1
  const limit = stageSettings(stage.settings).rounds
  if (limit && round > limit) {
    throw new Error(`This stage is limited to ${limit} rounds`)
  }

  let planned: PlannedMatch[]
  if (stage.format === 'mexicano') {
    planned = mexicanoRound(ranked, round)
  } else if (stage.format === 'swiss') {
    const played = stageMatches.flatMap(m => m.home_ids.length > 0 && m.away_ids.length > 0
      ? [[m.home_ids[0]!, m.away_ids[0]!] as const]
      : [])
    planned = swissRound({ ranked, played, round }).matches
  } else {
    throw new Error(`${stage.format} is not generated round by round`)
  }
  unwrap(await supabase.from('matches').insert(toMatchRows(tournament.id, stage.id, planned, [])))
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

export interface ScoreInput {
  evaluated: EvaluatedScore
  sets?: SetScores
}

export async function saveScore (matchId: string, { evaluated, sets }: ScoreInput, final: boolean) {
  unwrap(await supabase.from('matches').update({
    home_score: evaluated.homeScore,
    away_score: evaluated.awayScore,
    result: final ? evaluated.result : null,
    score: sets ? { sets } : {},
    status: final ? 'finished' : 'live',
  }).eq('id', matchId))
}

export async function setMatchStatus (matchId: string, status: MatchRow['status']) {
  const patch: Database['public']['Tables']['matches']['Update'] = { status }
  if (status === 'scheduled') {
    Object.assign(patch, { home_score: null, away_score: null, result: null, score: {} })
  }
  unwrap(await supabase.from('matches').update(patch).eq('id', matchId))
}

export async function assignLocation (matchId: string, locationId: string | null) {
  unwrap(await supabase.from('matches').update({ location_id: locationId }).eq('id', matchId))
}
