import {
  mdiBadminton,
  mdiBasketball,
  mdiBullseyeArrow,
  mdiChessKnight,
  mdiController,
  mdiGamepadVariant,
  mdiHandball,
  mdiHockeySticks,
  mdiSoccer,
  mdiTableTennis,
  mdiTennis,
  mdiTennisBall,
  mdiTrophyOutline,
  mdiVolleyball,
} from '@mdi/js'

/** Only the icons used by sport presets, so the bundle stays small. */
const SPORT_ICONS: Record<string, string> = {
  mdiBadminton,
  mdiBasketball,
  mdiBullseyeArrow,
  mdiChessKnight,
  mdiController,
  mdiGamepadVariant,
  mdiHandball,
  mdiHockeySticks,
  mdiSoccer,
  mdiTableTennis,
  mdiTennis,
  mdiTennisBall,
  mdiTrophyOutline,
  mdiVolleyball,
}

export const sportIcon = (name: string) => SPORT_ICONS[name] ?? mdiTrophyOutline

export const APP_NAME = 'Tournue'

export function publicUrl (slug: string) {
  return `${location.origin}/t/${slug}`
}

/** Brand gradient per sport category, used for tournament headers and cards. */
const CATEGORY_GRADIENTS: Record<string, string> = {
  ball: 'linear-gradient(135deg, #065F46 0%, #0A7B55 45%, #10B981 100%)',
  racket: 'linear-gradient(135deg, #0C4A6E 0%, #0369A1 50%, #06B6D4 100%)',
  esports: 'linear-gradient(135deg, #3B0764 0%, #6D28D9 50%, #DB2777 100%)',
  mind: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 50%, #6366F1 100%)',
  other: 'linear-gradient(135deg, #7C2D12 0%, #C2410C 50%, #F59E0B 100%)',
}

export const categoryGradient = (category: string) => CATEGORY_GRADIENTS[category] ?? CATEGORY_GRADIENTS.other!

/** Up to two initials, e.g. "FC Limmat" -> "FL", "Ana" -> "AN". */
export function initials (name: string): string {
  const words = name.replaceAll(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return '?'
  }
  if (words.length === 1) {
    return words[0]!.slice(0, 2).toUpperCase()
  }
  return (words[0]![0]! + words.at(-1)![0]!).toUpperCase()
}

/** Stable, pleasant colour for a name. */
export function nameHue (name: string): number {
  let h = 0
  for (const ch of name) {
    h = (h * 31 + ch.codePointAt(0)!) % 360
  }
  return h
}
