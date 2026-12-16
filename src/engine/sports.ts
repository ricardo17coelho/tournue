import type { ParticipantKind, PointsTable, StageFormat, Tiebreaker } from './types'

/**
 * How a match result is entered and evaluated.
 *  - score:    one number per side (goals, points, frags, ...)
 *  - sets:     games per set (padel, tennis, volleyball, ...). Sets won decide the match.
 *  - outcome:  only win / draw / loss (chess, board games, ...)
 */
export type ScoringKind = 'score' | 'sets' | 'outcome'

export interface SetRules {
  bestOf: number
  /** Last set played as a super tie-break (e.g. padel/tennis match tie-break to 10). */
  decidingSuperTiebreak?: boolean
}

export interface SportPreset {
  key: string
  /** mdi icon name (see @mdi/js), resolved in the UI */
  icon: string
  category: 'ball' | 'racket' | 'esports' | 'mind' | 'other'
  participantKinds: ParticipantKind[]
  scoring: ScoringKind
  allowDraw: boolean
  points: PointsTable
  sets?: SetRules
  tiebreakers: Tiebreaker[]
  formats: StageFormat[]
  defaultFormat: StageFormat
  /** i18n key for the thing matches are played on: court, pitch, table, console, ... */
  locationLabel: 'court' | 'pitch' | 'table' | 'station' | 'board' | 'field'
  /** Default match duration in minutes, used by the scheduler. */
  matchMinutes: number
  online: boolean
}

const BALL_FORMATS: StageFormat[] = ['round_robin', 'single_elimination', 'double_elimination', 'swiss']
const RACKET_FORMATS: StageFormat[] = [...BALL_FORMATS]
const FOOTBALL_TB: Tiebreaker[] = ['points', 'head_to_head', 'difference', 'scored', 'wins']
const SETS_TB: Tiebreaker[] = ['points', 'head_to_head', 'difference', 'wins']

export const SPORTS: readonly SportPreset[] = [
  {
    key: 'football',
    icon: 'mdiSoccer',
    category: 'ball',
    participantKinds: ['team'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'pitch',
    matchMinutes: 15,
    online: false,
  },
  {
    key: 'futsal',
    icon: 'mdiSoccer',
    category: 'ball',
    participantKinds: ['team'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'pitch',
    matchMinutes: 12,
    online: false,
  },
  {
    key: 'football_esports',
    icon: 'mdiGamepadVariant',
    category: 'esports',
    participantKinds: ['player', 'pair'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'station',
    matchMinutes: 15,
    online: true,
  },
  {
    key: 'padel',
    icon: 'mdiTennis',
    category: 'racket',
    participantKinds: ['pair', 'player'],
    scoring: 'sets',
    allowDraw: false,
    points: { win: 3, draw: 0, loss: 0 },
    sets: { bestOf: 3, decidingSuperTiebreak: true },
    tiebreakers: SETS_TB,
    formats: [...RACKET_FORMATS, 'americano', 'mexicano'],
    defaultFormat: 'americano',
    locationLabel: 'court',
    matchMinutes: 60,
    online: false,
  },
  {
    key: 'tennis',
    icon: 'mdiTennisBall',
    category: 'racket',
    participantKinds: ['player', 'pair'],
    scoring: 'sets',
    allowDraw: false,
    points: { win: 2, draw: 0, loss: 0 },
    sets: { bestOf: 3 },
    tiebreakers: SETS_TB,
    formats: RACKET_FORMATS,
    defaultFormat: 'single_elimination',
    locationLabel: 'court',
    matchMinutes: 90,
    online: false,
  },
  {
    key: 'table_tennis',
    icon: 'mdiTableTennis',
    category: 'racket',
    participantKinds: ['player', 'pair'],
    scoring: 'sets',
    allowDraw: false,
    points: { win: 2, draw: 0, loss: 0 },
    sets: { bestOf: 5 },
    tiebreakers: SETS_TB,
    formats: RACKET_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'table',
    matchMinutes: 20,
    online: false,
  },
  {
    key: 'badminton',
    icon: 'mdiBadminton',
    category: 'racket',
    participantKinds: ['player', 'pair'],
    scoring: 'sets',
    allowDraw: false,
    points: { win: 2, draw: 0, loss: 0 },
    sets: { bestOf: 3 },
    tiebreakers: SETS_TB,
    formats: RACKET_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'court',
    matchMinutes: 30,
    online: false,
  },
  {
    key: 'volleyball',
    icon: 'mdiVolleyball',
    category: 'ball',
    participantKinds: ['team', 'pair'],
    scoring: 'sets',
    allowDraw: false,
    points: { win: 3, draw: 0, loss: 0 },
    sets: { bestOf: 3 },
    tiebreakers: SETS_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'court',
    matchMinutes: 30,
    online: false,
  },
  {
    key: 'basketball',
    icon: 'mdiBasketball',
    category: 'ball',
    participantKinds: ['team'],
    scoring: 'score',
    allowDraw: false,
    points: { win: 2, draw: 0, loss: 1 },
    tiebreakers: ['points', 'head_to_head', 'difference', 'scored'],
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'court',
    matchMinutes: 20,
    online: false,
  },
  {
    key: 'handball',
    icon: 'mdiHandball',
    category: 'ball',
    participantKinds: ['team'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 2, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'court',
    matchMinutes: 20,
    online: false,
  },
  {
    key: 'floorball',
    icon: 'mdiHockeySticks',
    category: 'ball',
    participantKinds: ['team'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: BALL_FORMATS,
    defaultFormat: 'round_robin',
    locationLabel: 'field',
    matchMinutes: 15,
    online: false,
  },
  {
    key: 'darts',
    icon: 'mdiBullseyeArrow',
    category: 'other',
    participantKinds: ['player', 'pair'],
    scoring: 'score', // legs won
    allowDraw: false,
    points: { win: 2, draw: 0, loss: 0 },
    tiebreakers: ['points', 'head_to_head', 'difference', 'wins'],
    formats: [...BALL_FORMATS],
    defaultFormat: 'round_robin',
    locationLabel: 'board',
    matchMinutes: 20,
    online: false,
  },
  {
    key: 'chess',
    icon: 'mdiChessKnight',
    category: 'mind',
    participantKinds: ['player'],
    scoring: 'outcome',
    allowDraw: true,
    points: { win: 1, draw: 0.5, loss: 0 },
    tiebreakers: ['points', 'buchholz', 'head_to_head', 'wins'],
    formats: ['swiss', 'round_robin', 'single_elimination'],
    defaultFormat: 'swiss',
    locationLabel: 'board',
    matchMinutes: 30,
    online: true,
  },
  {
    key: 'esports',
    icon: 'mdiController',
    category: 'esports',
    participantKinds: ['player', 'team'],
    scoring: 'score', // maps / games won
    allowDraw: false,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: ['points', 'head_to_head', 'difference', 'wins'],
    formats: BALL_FORMATS,
    defaultFormat: 'single_elimination',
    locationLabel: 'station',
    matchMinutes: 30,
    online: true,
  },
  {
    key: 'custom',
    icon: 'mdiTrophyOutline',
    category: 'other',
    participantKinds: ['player', 'pair', 'team'],
    scoring: 'score',
    allowDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    tiebreakers: FOOTBALL_TB,
    formats: ['round_robin', 'single_elimination', 'double_elimination', 'swiss', 'americano', 'mexicano'],
    defaultFormat: 'round_robin',
    locationLabel: 'field',
    matchMinutes: 15,
    online: true,
  },
]

export function getSport (key: string): SportPreset {
  return SPORTS.find(s => s.key === key) ?? SPORTS.find(s => s.key === 'custom')!
}
