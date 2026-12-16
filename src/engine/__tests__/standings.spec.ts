import type { ScoredMatch } from '../types'
import { describe, expect, it } from 'vitest'
import { evaluateScore } from '../scoring'
import { getSport } from '../sports'
import { computeStandings } from '../standings'

function done (home: string, away: string, hs: number, as: number): ScoredMatch {
  return {
    homeIds: [home],
    awayIds: [away],
    status: 'finished',
    homeScore: hs,
    awayScore: as,
    result: hs > as ? 'home' : (as > hs ? 'away' : 'draw'),
  }
}

describe('computeStandings', () => {
  const football = getSport('football')
  const opts = { points: football.points, tiebreakers: football.tiebreakers }

  it('ranks by points, then head to head, then difference', () => {
    const rows = computeStandings(['a', 'b', 'c'], [
      done('a', 'b', 0, 1), // b beats a
      done('a', 'c', 5, 0),
      done('b', 'c', 0, 1),
    ], opts)
    // all on 3 pts; mini-table: a 3 (+4), b 3 (0), c 3 (-4)
    expect(rows.map(r => r.id)).toEqual(['a', 'b', 'c'])
    expect(rows.map(r => r.points)).toEqual([3, 3, 3])
  })

  it('uses head to head before goal difference for two tied teams', () => {
    const rows = computeStandings(['a', 'b', 'c'], [
      done('a', 'b', 0, 1),
      done('a', 'c', 9, 0),
      done('b', 'c', 1, 1),
      done('c', 'a', 0, 0),
    ], opts)
    // a: 4 pts, +8 ; b: 4 pts, +1 ; b beat a
    expect(rows.slice(0, 2).map(r => r.id)).toEqual(['b', 'a'])
  })

  it('ignores unfinished matches and shares ranks on full ties', () => {
    const rows = computeStandings(['a', 'b'], [
      done('a', 'b', 1, 1),
      { ...done('a', 'b', 3, 0), status: 'live' },
    ], opts)
    expect(rows.map(r => r.rank)).toEqual([1, 1])
    expect(rows[0]!.played).toBe(1)
  })

  it('credits every member of a side (americano)', () => {
    const rows = computeStandings(['p1', 'p2', 'p3', 'p4'], [{
      homeIds: ['p1', 'p2'],
      awayIds: ['p3', 'p4'],
      status: 'finished',
      homeScore: 14,
      awayScore: 10,
      result: 'home',
    }], { points: { win: 0, draw: 0, loss: 0 }, tiebreakers: ['scored'] })
    expect(rows.map(r => [r.id, r.scored])).toEqual([['p1', 14], ['p2', 14], ['p3', 10], ['p4', 10]])
  })

  it('computes buchholz', () => {
    const chess = getSport('chess')
    const rows = computeStandings(['a', 'b', 'c', 'd'], [
      { ...done('a', 'b', 1, 0) },
      { ...done('c', 'd', 1, 0) },
      { ...done('a', 'c', 1, 0) },
      { ...done('b', 'd', 1, 0) },
    ], { points: chess.points, tiebreakers: chess.tiebreakers })
    expect(rows[0]!.id).toBe('a')
    // b and c both 1 pt; c played a (2) + d (0) = 2, b played a (2) + d (0) = 2 -> head to head absent, wins equal
    expect(rows.find(r => r.id === 'a')!.buchholz).toBe(2)
  })
})

describe('evaluateScore', () => {
  it('evaluates padel sets with super tie-break', () => {
    expect(evaluateScore(getSport('padel'), { sets: [[6, 4], [3, 6], [10, 8]] }))
      .toEqual({ homeScore: 2, awayScore: 1, result: 'home' })
  })

  it('rejects incomplete set scores', () => {
    expect(evaluateScore(getSport('padel'), { sets: [[6, 4]] })).toBeNull()
  })

  it('needs a winner when draws are not allowed', () => {
    expect(evaluateScore(getSport('basketball'), { home: 50, away: 50 })).toBeNull()
    expect(evaluateScore(getSport('football'), { home: 1, away: 1 })?.result).toBe('draw')
  })

  it('accepts an explicit winner on a level score (penalties)', () => {
    expect(evaluateScore(getSport('esports'), { home: 1, away: 1, result: 'away' })?.result).toBe('away')
  })
})
