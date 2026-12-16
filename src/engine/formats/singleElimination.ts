import type { PlannedMatch } from '../types'

export interface SingleEliminationOptions {
  thirdPlace?: boolean
  keyPrefix?: string
}

/**
 * Standard tournament seeding order for a bracket of `size` (power of two):
 * size 8 -> [1, 8, 4, 5, 2, 7, 3, 6]. Seeds 1 and 2 can only meet in the final.
 */
export function seedOrder (size: number): number[] {
  let order = [1]
  while (order.length < size) {
    const next = order.length * 2 + 1
    order = order.flatMap(seed => [seed, next - seed])
  }
  return order
}

export function nextPowerOfTwo (n: number): number {
  let p = 1
  while (p < n) {
    p *= 2
  }
  return p
}

/**
 * Seeded knockout bracket. `participants` must be in seed order (best first).
 * Missing slots become byes: top seeds get them, and those round-1 matches are
 * flagged `bye` so the app can auto-advance them.
 */
export function singleElimination (
  participants: readonly string[],
  options: SingleEliminationOptions = {},
): PlannedMatch[] {
  const { thirdPlace = false, keyPrefix = 'se' } = options
  if (participants.length < 2) {
    return []
  }

  const size = nextPowerOfTwo(participants.length)
  const order = seedOrder(size)
  const rounds = Math.log2(size)
  const matches: PlannedMatch[] = []
  const key = (round: number, pos: number) => `${keyPrefix}-r${round}-m${pos}`

  // Round 1
  for (let i = 0; i < size / 2; i++) {
    const home = participants[order[2 * i]! - 1]
    const away = participants[order[2 * i + 1]! - 1]
    matches.push({
      key: key(1, i + 1),
      round: 1,
      position: i + 1,
      bracket: 'winners',
      home: home ? [home] : [],
      away: away ? [away] : [],
      bye: !home || !away,
    })
  }

  // Later rounds are wired to their feeders
  for (let round = 2; round <= rounds; round++) {
    const count = size / 2 ** round
    for (let i = 0; i < count; i++) {
      matches.push({
        key: key(round, i + 1),
        round,
        position: i + 1,
        bracket: round === rounds ? 'final' : 'winners',
        home: [],
        away: [],
        homeFrom: { key: key(round - 1, 2 * i + 1), outcome: 'winner' },
        awayFrom: { key: key(round - 1, 2 * i + 2), outcome: 'winner' },
      })
    }
  }

  if (thirdPlace && rounds >= 2) {
    matches.push({
      key: `${keyPrefix}-third`,
      round: rounds,
      position: 2,
      bracket: 'third_place',
      home: [],
      away: [],
      homeFrom: { key: key(rounds - 1, 1), outcome: 'loser' },
      awayFrom: { key: key(rounds - 1, 2), outcome: 'loser' },
    })
  }

  return matches
}
