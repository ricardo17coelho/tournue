import type { LiveTournament } from './useLiveTournament'
import type { StandingRow } from '@/engine'
import type { MatchRow, StageRow } from '@/lib/database.types'
import { computed } from 'vue'
import { computeStandings } from '@/engine'
import { effectiveRules, isIndividualPointsFormat } from '@/lib/settings'
import { toScored } from '@/services/tournaments'

export interface GroupView {
  id: string | null
  name: string
  participantIds: string[]
  matches: MatchRow[]
  standings: StandingRow[]
}

export interface StageView {
  stage: StageRow
  matches: MatchRow[]
  isBracket: boolean
  individual: boolean
  groups: GroupView[]
  rounds: number[]
  finished: boolean
}

/** Derived, display-ready data per stage (standings per group, rounds, ...). Recomputes on every realtime change. */
export function useStageViews (live: LiveTournament) {
  return computed<StageView[]>(() => {
    const t = live.tournament.value
    if (!t) {
      return []
    }
    const rules = effectiveRules(t)

    return live.stages.value
      .toSorted((a, b) => a.position - b.position)
      .map(stage => {
        const matches = live.matches.value
          .filter(m => m.stage_id === stage.id)
          .toSorted((a, b) => a.round - b.round || a.position - b.position)
        const individual = isIndividualPointsFormat(stage.format)
        const isBracket = stage.format === 'single_elimination' || stage.format === 'double_elimination'
        const options = individual
          ? { points: { win: 0, draw: 0, loss: 0 }, tiebreakers: ['scored', 'difference', 'wins'] as const }
          : { points: rules.points, tiebreakers: rules.tiebreakers }

        const stageGroups = live.groups.value
          .filter(g => g.stage_id === stage.id)
          .toSorted((a, b) => a.position - b.position)
        const entries = live.entries.value.filter(e => e.stage_id === stage.id)
        const groupDefs = stageGroups.length > 0
          ? stageGroups.map(g => ({ id: g.id as string | null, name: g.name }))
          : [{ id: null, name: stage.name }]

        const groups = groupDefs.map(g => {
          const participantIds = entries
            .filter(e => e.group_id === g.id || stageGroups.length === 0)
            .toSorted((a, b) => (a.seed ?? 0) - (b.seed ?? 0))
            .map(e => e.participant_id)
          const groupMatches = stageGroups.length > 0 ? matches.filter(m => m.group_id === g.id) : matches
          return {
            ...g,
            participantIds,
            matches: groupMatches,
            standings: isBracket ? [] : computeStandings(participantIds, groupMatches.map(m => toScored(m)), { ...options, tiebreakers: [...options.tiebreakers] }),
          }
        })

        return {
          stage,
          matches,
          isBracket,
          individual,
          groups,
          rounds: [...new Set(matches.map(m => m.round))],
          finished: matches.length > 0 && matches.every(m => m.status === 'finished' || m.status === 'cancelled'),
        }
      })
  })
}
