import type { PlannedMatch } from '../types'

export interface SwissRoundInput {
  /** Participants ranked by current standings, best first. */
  ranked: readonly string[]
  /** Pairs that already met, in any order. */
  played: ReadonlyArray<readonly [string, string]>
  /** Participants that already received a bye (they will not get another). */
  hadBye?: readonly string[]
  round: number
  keyPrefix?: string
}

/**
 * Pair one Swiss round: neighbours in the ranking play each other, never twice.
 * Backtracking search, so it always finds a valid pairing when one exists.
 * With an odd count, the lowest-ranked participant without a previous bye sits out.
 */
export function swissRound (input: SwissRoundInput): { matches: PlannedMatch[], bye?: string } {
  const { ranked, played, hadBye = [], round, keyPrefix = 'sw' } = input
  const met = new Set(played.map(([a, b]) => pairKey(a, b)))

  let pool = [...ranked]
  let bye: string | undefined
  if (pool.length % 2 === 1) {
    bye = pool.findLast(p => !hadBye.includes(p)) ?? pool.at(-1)
    pool = pool.filter(p => p !== bye)
  }

  const pairs = pair(pool, met) ?? pair(pool, new Set()) // fall back to allowing rematches
  const matches = (pairs ?? []).map(([home, away], i) => ({
    key: `${keyPrefix}-r${round}-m${i + 1}`,
    round,
    position: i + 1,
    home: [home],
    away: [away],
  }))

  return { matches, bye }
}

function pairKey (a: string, b: string) {
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

function pair (pool: string[], met: Set<string>): Array<[string, string]> | null {
  if (pool.length === 0) {
    return []
  }
  const [first, ...rest] = pool
  for (const [i, candidate] of rest.entries()) {
    if (met.has(pairKey(first!, candidate))) {
      continue
    }
    const remaining = rest.filter((_, j) => j !== i)
    const tail = pair(remaining, met)
    if (tail) {
      return [[first!, candidate], ...tail]
    }
  }
  return null
}

/** Recommended number of Swiss rounds: enough to find a clear winner. */
export function swissRoundCount (participants: number): number {
  return Math.max(1, Math.ceil(Math.log2(Math.max(2, participants))))
}
