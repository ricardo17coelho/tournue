import type { PlannedMatch } from '../types'

export interface RoundRobinOptions {
  /** 1 = single round robin, 2 = home & away, ... */
  legs?: number
  /** Group index stored on generated matches. */
  group?: number
  /** Prefix for generated match keys (keeps keys unique across groups). */
  keyPrefix?: string
}

const BYE = Symbol('bye')
type Slot = string | typeof BYE

/**
 * Circle method ("Berger tables"). Every participant meets every other one
 * exactly once per leg; with an odd count one participant rests each round.
 * Home/away alternates for the fixed participant so nobody plays home every week.
 * Deterministic: shuffle the input first if a random draw is wanted.
 */
export function roundRobin (participants: readonly string[], options: RoundRobinOptions = {}): PlannedMatch[] {
  const { legs = 1, group, keyPrefix = group === undefined ? 'rr' : `g${group}` } = options
  if (participants.length < 2) {
    return []
  }

  const slots: Slot[] = [...participants]
  if (slots.length % 2 === 1) {
    slots.push(BYE)
  }
  const n = slots.length
  const roundsPerLeg = n - 1
  const matches: PlannedMatch[] = []

  let rotation = [...slots]
  const firstLeg: Array<Array<[string, string]>> = []

  for (let r = 0; r < roundsPerLeg; r++) {
    const pairs: Array<[string, string]> = []
    for (let i = 0; i < n / 2; i++) {
      const a = rotation[i]!
      const b = rotation[n - 1 - i]!
      if (a === BYE || b === BYE) {
        continue
      }
      // Alternate the fixed participant's side; others alternate by slot index.
      const swap = i === 0 ? r % 2 === 1 : i % 2 === 1
      pairs.push(swap ? [b, a] : [a, b])
    }
    firstLeg.push(pairs)
    // keep slot 0 fixed, rotate the rest clockwise
    rotation = [rotation[0]!, rotation[n - 1]!, ...rotation.slice(1, n - 1)]
  }

  for (let leg = 0; leg < legs; leg++) {
    for (const [r, pairs] of firstLeg.entries()) {
      const round = leg * roundsPerLeg + r + 1
      for (const [position, [home, away]] of pairs.entries()) {
        const flip = leg % 2 === 1
        matches.push({
          key: `${keyPrefix}-r${round}-m${position + 1}`,
          round,
          position: position + 1,
          group,
          home: [flip ? away : home],
          away: [flip ? home : away],
        })
      }
    }
  }

  return matches
}

/**
 * Distribute participants over `groupCount` groups using a snake draft on seed
 * order (1,2,3,4 | 8,7,6,5 | ...), so strong seeds are spread evenly.
 */
export function snakeGroups<T> (seeded: readonly T[], groupCount: number): T[][] {
  const groups: T[][] = Array.from({ length: Math.max(1, groupCount) }, () => [])
  for (const [i, item] of seeded.entries()) {
    const row = Math.floor(i / groups.length)
    const col = i % groups.length
    groups[row % 2 === 0 ? col : groups.length - 1 - col]!.push(item)
  }
  return groups
}
