import type { HelpContent } from './types'
import de from './de'
import en from './en'
import pt from './pt'

export const HELP: Record<string, HelpContent> = { en, de, pt }

export function helpFor (locale: string): HelpContent {
  return HELP[locale] ?? en
}

/** Plain text of a section, for search. */
export function sectionText (section: HelpContent['chapters'][number]['sections'][number]): string {
  return [
    section.title,
    ...section.blocks.flatMap(b => {
      switch (b.type) {
        case 'list':
        case 'steps': {
          return b.items
        }
        case 'table': {
          return [...b.head, ...b.rows.flat()]
        }
        case 'example': {
          return [b.title, ...b.lines]
        }
        case 'generated': {
          return []
        }
        default: {
          return [b.text]
        }
      }
    }),
  ].join(' ')
}

/** Lower-case and strip accents, so "ecra" finds "ecrã". */
export function normalize (text: string): string {
  return text.normalize('NFD').replaceAll(/\p{Diacritic}/gu, '').replaceAll('*', '').toLowerCase()
}
