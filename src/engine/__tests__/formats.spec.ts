import { describe, expect, it } from 'vitest'
import { americano, mexicanoRound } from '../formats/americano'
import { roundRobin, snakeGroups } from '../formats/roundRobin'
import { seedOrder, singleElimination } from '../formats/singleElimination'
import { swissRound } from '../formats/swiss'

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i + 1}`)
const pairKey = (a: string, b: string) => [a, b].toSorted().join('|')

describe('roundRobin', () => {
  it.each([2, 3, 4, 5, 8, 9])('every pair meets exactly once (%i participants)', n => {
    const matches = roundRobin(ids(n))
    expect(matches).toHaveLength((n * (n - 1)) / 2)
    const pairs = new Set(matches.map(m => pairKey(m.home[0]!, m.away[0]!)))
    expect(pairs.size).toBe(matches.length)
  })

  it('nobody plays twice in one round', () => {
    const matches = roundRobin(ids(7))
    for (const round of new Set(matches.map(m => m.round))) {
      const playing = matches.filter(m => m.round === round).flatMap(m => [...m.home, ...m.away])
      expect(new Set(playing).size).toBe(playing.length)
    }
  })

  it('second leg mirrors home and away', () => {
    const matches = roundRobin(ids(4), { legs: 2 })
    expect(matches).toHaveLength(12)
    const first = matches.filter(m => m.round <= 3)
    const second = matches.filter(m => m.round > 3)
    for (const m of first) {
      expect(second.some(s => s.home[0] === m.away[0] && s.away[0] === m.home[0])).toBe(true)
    }
  })

  it('balances home games', () => {
    const matches = roundRobin(ids(6))
    for (const p of ids(6)) {
      const home = matches.filter(m => m.home[0] === p).length
      expect(home).toBeGreaterThanOrEqual(2)
      expect(home).toBeLessThanOrEqual(3)
    }
  })
})

describe('snakeGroups', () => {
  it('spreads seeds', () => {
    expect(snakeGroups(ids(8), 2)).toEqual([['p1', 'p4', 'p5', 'p8'], ['p2', 'p3', 'p6', 'p7']])
  })
})

describe('singleElimination', () => {
  it('uses standard seeding', () => {
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6])
  })

  it('gives byes to top seeds and wires rounds', () => {
    const matches = singleElimination(ids(6), { thirdPlace: true })
    const r1 = matches.filter(m => m.round === 1)
    expect(r1).toHaveLength(4)
    expect(r1.filter(m => m.bye).map(m => m.home[0])).toEqual(['p1', 'p2'])
    const final = matches.find(m => m.bracket === 'final')!
    expect(final.homeFrom).toEqual({ key: 'se-r2-m1', outcome: 'winner' })
    expect(matches.find(m => m.bracket === 'third_place')!.awayFrom).toEqual({ key: 'se-r2-m2', outcome: 'loser' })
    expect(matches).toHaveLength(4 + 2 + 1 + 1)
  })
})

describe('swissRound', () => {
  it('avoids rematches and gives the bye to the lowest ranked', () => {
    const { matches, bye } = swissRound({
      ranked: ids(5),
      played: [['p1', 'p2'], ['p3', 'p4']],
      round: 2,
    })
    expect(bye).toBe('p5')
    for (const m of matches) {
      expect(['p1|p2', 'p3|p4']).not.toContain(pairKey(m.home[0]!, m.away[0]!))
    }
    expect(matches).toHaveLength(2)
  })
})

describe('americano', () => {
  it.each([4, 8, 12])('everyone partners everyone exactly once (%i players)', n => {
    const matches = americano(ids(n))
    const partners = matches.flatMap(m => [pairKey(m.home[0]!, m.home[1]!), pairKey(m.away[0]!, m.away[1]!)])
    expect(new Set(partners).size).toBe((n * (n - 1)) / 2)
    expect(partners).toHaveLength((n * (n - 1)) / 2)
  })

  it('rejects counts that are not a multiple of 4', () => {
    expect(() => americano(ids(6))).toThrow(RangeError)
  })

  it('mexicano pairs 1+4 vs 2+3 per court', () => {
    expect(mexicanoRound(ids(8), 2).map(m => [m.home, m.away])).toEqual([
      [['p1', 'p4'], ['p2', 'p3']],
      [['p5', 'p8'], ['p6', 'p7']],
    ])
  })
})
