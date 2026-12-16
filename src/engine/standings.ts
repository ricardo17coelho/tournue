import type { PointsTable, ScoredMatch, StandingRow, Tiebreaker } from './types'

export interface StandingsOptions {
  points: PointsTable
  tiebreakers: Tiebreaker[]
}

type Row = Omit<StandingRow, 'rank'>

/**
 * Compute a ranking from finished matches.
 * Works for 1v1 as well as multi-member sides (Americano): every id on a side
 * is credited with the side's result and score.
 */
export function computeStandings (
  participantIds: readonly string[],
  matches: readonly ScoredMatch[],
  options: StandingsOptions,
): StandingRow[] {
  const finished = matches.filter(m => m.status === 'finished' && m.result !== null)
  const rows = tally(participantIds, finished, options.points)

  // Buchholz = sum of opponents' points (Swiss / chess)
  if (options.tiebreakers.includes('buchholz')) {
    for (const m of finished) {
      for (const id of m.homeIds) {
        bump(rows, id, m.awayIds, rows)
      }
      for (const id of m.awayIds) {
        bump(rows, id, m.homeIds, rows)
      }
    }
  }

  const sorted = sortRows([...rows.values()], finished, options)
  return assignRanks(sorted, finished, options)
}

function bump (rows: Map<string, Row>, id: string, opponents: string[], all: Map<string, Row>) {
  const row = rows.get(id)
  if (!row) {
    return
  }
  for (const o of opponents) {
    row.buchholz += all.get(o)?.points ?? 0
  }
}

function emptyRow (id: string): Row {
  return { id, played: 0, won: 0, drawn: 0, lost: 0, scored: 0, conceded: 0, difference: 0, points: 0, buchholz: 0 }
}

function tally (ids: readonly string[], matches: readonly ScoredMatch[], points: PointsTable): Map<string, Row> {
  const rows = new Map(ids.map(id => [id, emptyRow(id)]))
  for (const m of matches) {
    apply(rows, m.homeIds, m.homeScore ?? 0, m.awayScore ?? 0, m.result === 'home' ? 'w' : (m.result === 'draw' ? 'd' : 'l'), points)
    apply(rows, m.awayIds, m.awayScore ?? 0, m.homeScore ?? 0, m.result === 'away' ? 'w' : (m.result === 'draw' ? 'd' : 'l'), points)
  }
  return rows
}

function apply (rows: Map<string, Row>, ids: string[], scored: number, conceded: number, outcome: 'w' | 'd' | 'l', points: PointsTable) {
  for (const id of ids) {
    const row = rows.get(id)
    if (!row) {
      continue
    }
    row.played++
    row.scored += scored
    row.conceded += conceded
    row.difference = row.scored - row.conceded
    if (outcome === 'w') {
      row.won++
      row.points += points.win
    } else if (outcome === 'd') {
      row.drawn++
      row.points += points.draw
    } else {
      row.lost++
      row.points += points.loss
    }
  }
}

/**
 * Sort by tiebreakers in order. Rows are bucketed by the current tiebreaker
 * and each bucket of tied rows is resolved by the next one.
 * `head_to_head` builds a mini-table of the matches among the rows still tied.
 */
function sortRows (rows: Row[], matches: readonly ScoredMatch[], options: StandingsOptions): Row[] {
  return sortSegment(rows, matches, options, 0)
}

function sortSegment (rows: Row[], matches: readonly ScoredMatch[], options: StandingsOptions, level: number): Row[] {
  if (rows.length <= 1 || level >= options.tiebreakers.length) {
    return rows
  }
  const tb = options.tiebreakers[level]!
  let keyOf: (r: Row) => number

  if (tb === 'head_to_head') {
    const ids = new Set(rows.map(r => r.id))
    const mutual = matches.filter(m => m.homeIds.every(id => ids.has(id)) && m.awayIds.every(id => ids.has(id)))
    const mini = tally([...ids], mutual, options.points)
    keyOf = r => {
      const m = mini.get(r.id)!
      return m.points * 100_000 + m.difference
    }
  } else {
    keyOf = r => valueOf(tb, r)
  }

  const buckets = new Map<number, Row[]>()
  for (const r of rows) {
    const k = keyOf(r)
    buckets.set(k, [...(buckets.get(k) ?? []), r])
  }
  const keys = [...buckets.keys()].toSorted((x, y) => y - x)
  return keys.flatMap(k => sortSegment(buckets.get(k)!, matches, options, level + 1))
}

function valueOf (tb: Exclude<Tiebreaker, 'head_to_head'>, r: Row): number {
  switch (tb) {
    case 'points': {
      return r.points
    }
    case 'difference': {
      return r.difference
    }
    case 'scored': {
      return r.scored
    }
    case 'wins': {
      return r.won
    }
    case 'buchholz': {
      return r.buchholz
    }
  }
}

/** Equal rows on every tiebreaker share a rank (1, 2, 2, 4). */
function assignRanks (rows: Row[], matches: readonly ScoredMatch[], options: StandingsOptions): StandingRow[] {
  const result: StandingRow[] = []
  for (const [i, row] of rows.entries()) {
    const prev = result[i - 1]
    const tied = prev !== undefined && options.tiebreakers
      .filter((tb): tb is Exclude<Tiebreaker, 'head_to_head'> => tb !== 'head_to_head')
      .every(tb => valueOf(tb, prev) === valueOf(tb, row))
      && (!options.tiebreakers.includes('head_to_head') || headToHeadLevel(prev.id, row.id, matches))
    result.push({ ...row, rank: tied ? prev.rank : i + 1 })
  }
  return result
}

function headToHeadLevel (a: string, b: string, matches: readonly ScoredMatch[]): boolean {
  let balance = 0
  for (const m of matches) {
    if (m.homeIds.includes(a) && m.awayIds.includes(b)) {
      balance += m.result === 'home' ? 1 : (m.result === 'away' ? -1 : 0)
    } else if (m.homeIds.includes(b) && m.awayIds.includes(a)) {
      balance += m.result === 'away' ? 1 : (m.result === 'home' ? -1 : 0)
    }
  }
  return balance === 0
}
