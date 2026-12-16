import type { SportPreset } from './sports'
import type { MatchResult } from './types'

/** Games per set, e.g. [[6, 4], [3, 6], [10, 8]] */
export type SetScores = Array<[number, number]>

export interface EvaluatedScore {
  homeScore: number
  awayScore: number
  result: MatchResult
}

/**
 * Turn raw input into normalised totals + result.
 *  - score: totals are the numbers entered
 *  - sets:  totals are sets won; the side with more sets wins
 * Returns null when the input does not describe a complete, valid result.
 */
export function evaluateScore (
  sport: Pick<SportPreset, 'scoring' | 'allowDraw' | 'sets'>,
  input: { home?: number | null, away?: number | null, sets?: SetScores, result?: MatchResult | null },
): EvaluatedScore | null {
  switch (sport.scoring) {
    case 'score': {
      const { home, away } = input
      if (!isScore(home) || !isScore(away)) {
        return null
      }
      // Knockouts that cannot draw need a winner, e.g. after penalties: pass `result` explicitly.
      const natural: MatchResult = home > away ? 'home' : (away > home ? 'away' : 'draw')
      const result = natural === 'draw' && input.result && input.result !== 'draw' ? input.result : natural
      if (result === 'draw' && !sport.allowDraw) {
        return null
      }
      return { homeScore: home, awayScore: away, result }
    }

    case 'sets': {
      const sets = (input.sets ?? []).filter(([h, a]) => isScore(h) && isScore(a) && h !== a)
      if (sets.length === 0) {
        return null
      }
      const homeSets = sets.filter(([h, a]) => h > a).length
      const awaySets = sets.length - homeSets
      const needed = Math.floor((sport.sets?.bestOf ?? 3) / 2) + 1
      if (homeSets < needed && awaySets < needed) {
        return null
      }
      return { homeScore: homeSets, awayScore: awaySets, result: homeSets > awaySets ? 'home' : 'away' }
    }

    case 'outcome': {
      const { result } = input
      if (!result || (result === 'draw' && !sport.allowDraw)) {
        return null
      }
      return {
        homeScore: result === 'home' ? 1 : 0,
        awayScore: result === 'away' ? 1 : 0,
        result,
      }
    }
  }
}

function isScore (n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0
}
