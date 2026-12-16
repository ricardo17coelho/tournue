import type { PlannedMatch } from '../types'
import { roundRobin } from './roundRobin'

/**
 * Americano (padel / beach volleyball / doubles):
 * individual players, partners rotate every round, everyone partners everyone
 * else exactly once. Matches are scored in points (e.g. 21 or 24 per match),
 * and the individual ranking is the sum of points scored.
 *
 * Construction: a round robin over the *players* gives n-1 rounds of n/2
 * partner pairs where every pair appears once. Each round, consecutive
 * partner pairs face each other on a court.
 * Requires a multiple of 4 players.
 */
export function americano (players: readonly string[], keyPrefix = 'am'): PlannedMatch[] {
  if (players.length < 4 || players.length % 4 !== 0) {
    throw new RangeError('Americano needs a multiple of 4 players (4, 8, 12, ...)')
  }

  const partnerRounds = new Map<number, Array<[string, string]>>()
  for (const m of roundRobin(players)) {
    const list = partnerRounds.get(m.round) ?? []
    list.push([m.home[0]!, m.away[0]!])
    partnerRounds.set(m.round, list)
  }

  const matches: PlannedMatch[] = []
  for (const [round, pairs] of partnerRounds) {
    for (let i = 0; i + 1 < pairs.length; i += 2) {
      const court = i / 2 + 1
      matches.push({
        key: `${keyPrefix}-r${round}-c${court}`,
        round,
        position: court,
        home: [...pairs[i]!],
        away: [...pairs[i + 1]!],
      })
    }
  }
  return matches
}

/**
 * Mexicano: like Americano, but each round is drawn from the current ranking.
 * Players are taken four at a time (1-4 on court 1, 5-8 on court 2, ...) and
 * #1 + #4 play #2 + #3, which keeps matches close.
 * Round 1 is usually drawn from a random or seeded order.
 */
export function mexicanoRound (ranked: readonly string[], round: number, keyPrefix = 'mx'): PlannedMatch[] {
  if (ranked.length < 4 || ranked.length % 4 !== 0) {
    throw new RangeError('Mexicano needs a multiple of 4 players (4, 8, 12, ...)')
  }
  const matches: PlannedMatch[] = []
  for (let i = 0; i < ranked.length; i += 4) {
    const [a, b, c, d] = ranked.slice(i, i + 4) as [string, string, string, string]
    const court = i / 4 + 1
    matches.push({
      key: `${keyPrefix}-r${round}-c${court}`,
      round,
      position: court,
      home: [a, d],
      away: [b, c],
    })
  }
  return matches
}
