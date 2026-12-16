import type { Json, TournamentRow } from './database.types'
import type { PointsTable, StageFormat, Tiebreaker } from '@/engine'
import { getSport } from '@/engine'

/** Shape stored in `tournaments.settings`. Everything is optional and falls back to the sport preset. */
export type TournamentSettings = {
  points?: PointsTable
  tiebreakers?: Tiebreaker[]
  bestOf?: number
  matchMinutes?: number
  /** Americano / Mexicano: points played per match (e.g. 24) */
  pointsPerMatch?: number
}

export type StageSettings = {
  legs?: number
  groups?: number
  qualifiersPerGroup?: number
  thirdPlace?: boolean
  rounds?: number
}

function asObject (value: Json): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

export function tournamentSettings (t: Pick<TournamentRow, 'settings'>): TournamentSettings {
  return asObject(t.settings) as TournamentSettings
}

export function stageSettings (value: Json): StageSettings {
  return asObject(value) as StageSettings
}

/** Effective rules: sport preset overridden by the tournament's settings. */
export function effectiveRules (t: Pick<TournamentRow, 'sport' | 'settings'>) {
  const sport = getSport(t.sport)
  const s = tournamentSettings(t)
  return {
    sport,
    points: s.points ?? sport.points,
    tiebreakers: s.tiebreakers ?? sport.tiebreakers,
    sets: sport.sets ? { ...sport.sets, bestOf: s.bestOf ?? sport.sets.bestOf } : undefined,
    matchMinutes: s.matchMinutes ?? sport.matchMinutes,
  }
}

/** Americano/Mexicano rank individuals by points scored, not by match points. */
export function isIndividualPointsFormat (format: StageFormat) {
  return format === 'americano' || format === 'mexicano'
}
