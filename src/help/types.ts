/**
 * Help content model. Text supports **bold** and *italic* (UI labels) only; everything else is plain text
 * (rendered without v-html).
 */
export type HelpBlock
  = | { type: 'p', text: string }
    | { type: 'list', items: string[] }
    | { type: 'steps', items: string[] }
    | { type: 'tip', text: string }
    | { type: 'warn', text: string }
    | { type: 'soon', text: string }
    | { type: 'table', head: string[], rows: string[][] }
    | { type: 'example', title: string, lines: string[] }
  /** Tables generated from the engine, so they always match the app */
    | { type: 'generated', name: 'sports' | 'tiebreakers' }

export type TiebreakerKey = 'points' | 'head_to_head' | 'difference' | 'scored' | 'wins' | 'buchholz'

export interface HelpSection {
  id: string
  title: string
  blocks: HelpBlock[]
}

export interface HelpChapter {
  id: string
  title: string
  icon: string
  sections: HelpSection[]
}

export interface HelpContent {
  title: string
  intro: string
  searchLabel: string
  noResults: string
  contents: string
  chapters: HelpChapter[]
  /** Labels for generated tables */
  labels: {
    sport: string
    scoring: string
    draws: string
    points: string
    bestOf: string
    formats: string
    defaultFormat: string
    yes: string
    no: string
    scoringKinds: Record<'score' | 'sets' | 'outcome', string>
    tiebreaker: string
    meaning: string
    usedBy: string
    tiebreakers: Record<TiebreakerKey, string>
    tiebreakerNames: Record<TiebreakerKey, string>
    orderBySport: string
    soon: string
  }
}
