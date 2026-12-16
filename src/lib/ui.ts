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
