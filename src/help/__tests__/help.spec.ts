import type { HelpBlock, HelpContent } from '../types'
import { describe, expect, it } from 'vitest'
import { HELP, normalize, sectionText } from '../index'

/** Structure without text: chapter/section ids and block types/sizes. */
function shape (c: HelpContent) {
  return c.chapters.map(ch => ({
    id: ch.id,
    icon: ch.icon,
    sections: ch.sections.map(s => ({
      id: s.id,
      blocks: s.blocks.map((b: HelpBlock) => {
        switch (b.type) {
          case 'list':
          case 'steps': {
            return `${b.type}:${b.items.length}`
          }
          case 'table': {
            return `table:${b.head.length}x${b.rows.length}`
          }
          case 'example': {
            return `example:${b.lines.length}`
          }
          case 'generated': {
            return `generated:${b.name}`
          }
          default: {
            return b.type
          }
        }
      }),
    })),
  }))
}

describe('help content', () => {
  it('has the same structure in every language', () => {
    const [first, ...rest] = Object.values(HELP)
    for (const other of rest) {
      expect(shape(other)).toEqual(shape(first!))
    }
  })

  it('uses unique section ids', () => {
    const ids = HELP.en!.chapters.flatMap(c => c.sections.map(s => s.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has balanced emphasis markers', () => {
    for (const content of Object.values(HELP)) {
      for (const section of content.chapters.flatMap(c => c.sections)) {
        const text = sectionText(section).replaceAll('**', '')
        expect((text.match(/\*/g) ?? []).length % 2, `${section.id}: ${text}`).toBe(0)
      }
    }
  })

  it('searches without accents', () => {
    expect(normalize('Ecrã grande')).toBe('ecra grande')
  })
})
