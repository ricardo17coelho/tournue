<template>
  <v-table class="bg-transparent tabular" density="comfortable" hover>
    <thead>
      <tr class="text-label-small text-uppercase">
        <th class="text-center px-2" style="width: 44px">#</th>
        <th class="px-2">{{ t('standings.name') }}</th>
        <th class="text-end px-2" :title="t('standings.playedLong')">{{ t('standings.played') }}</th>

        <template v-if="variant === 'league'">
          <th v-if="smAndUp" class="text-end px-2">{{ t('standings.won') }}</th>
          <th v-if="smAndUp" class="text-end px-2">{{ t('standings.drawn') }}</th>
          <th v-if="smAndUp" class="text-end px-2">{{ t('standings.lost') }}</th>
          <th v-if="mdAndUp" class="text-end px-2">{{ t('standings.score') }}</th>
          <th class="text-end px-2">{{ t('standings.diff') }}</th>
          <th v-if="lgAndUp && matches" class="px-2">{{ t('standings.form') }}</th>
          <th class="text-end px-2 text-high-emphasis">{{ t('standings.points') }}</th>
        </template>

        <template v-else>
          <th class="text-end px-2">{{ t('standings.won') }}</th>
          <th v-if="smAndUp" class="text-end px-2">{{ t('standings.diff') }}</th>
          <th class="text-end px-2 text-high-emphasis">{{ t('standings.pointsScored') }}</th>
        </template>
      </tr>
    </thead>

    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td :class="['text-center px-2', { 'border-s-lg border-primary border-opacity-100': row.rank <= highlight }]">
          <v-avatar
            class="text-label-medium font-weight-bold"
            :color="medals && row.rank === 1 ? 'secondary' : (row.rank <= highlight ? 'primary' : undefined)"
            rounded="lg"
            size="26"
            :variant="(medals && row.rank === 1) || row.rank <= highlight ? 'flat' : 'tonal'"
          >{{ row.rank }}</v-avatar>
        </td>

        <td class="standings__name w-100 px-2">
          <span class="d-flex align-center ga-3">
            <TeamAvatar :ids="[row.id]" :names="[nameOf([row.id])]" :size="26" />
            <span class="text-truncate font-weight-medium">{{ nameOf([row.id]) }}</span>
          </span>
        </td>

        <td class="text-end px-2">{{ row.played }}</td>

        <template v-if="variant === 'league'">
          <td v-if="smAndUp" class="text-end px-2">{{ row.won }}</td>
          <td v-if="smAndUp" class="text-end px-2">{{ row.drawn }}</td>
          <td v-if="smAndUp" class="text-end px-2">{{ row.lost }}</td>
          <td v-if="mdAndUp" class="text-end px-2 text-medium-emphasis text-no-wrap">{{ row.scored }}:{{ row.conceded }}</td>
          <td :class="['text-end px-2', row.difference > 0 ? 'text-success' : (row.difference < 0 ? 'text-error' : '')]">{{ row.difference > 0 ? '+' : '' }}{{ row.difference }}</td>

          <td v-if="lgAndUp && matches" class="px-2 text-no-wrap">
            <v-icon
              v-for="(f, i) in form.get(row.id) ?? []"
              :key="i"
              class="me-1"
              :color="FORM_COLOR[f]"
              :icon="mdiCircle"
              size="10"
              :title="f"
            />
          </td>

          <td class="text-end px-2 font-display font-weight-black text-body-large">{{ row.points }}</td>
        </template>

        <template v-else>
          <td class="text-end px-2">{{ row.won }}</td>
          <td v-if="smAndUp" class="text-end px-2">{{ row.difference > 0 ? '+' : '' }}{{ row.difference }}</td>
          <td class="text-end px-2 font-display font-weight-black text-body-large">{{ row.scored }}</td>
        </template>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
  import type { StandingRow } from '@/engine'
  import type { MatchRow } from '@/lib/database.types'
  import { mdiCircle } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useDisplay } from 'vuetify'
  import TeamAvatar from './TeamAvatar.vue'

  const props = withDefaults(defineProps<{
    rows: StandingRow[]
    nameOf: (ids: readonly string[]) => string
    /** league: W/D/L/diff/points – individual: points scored (Americano) */
    variant?: 'league' | 'individual'
    /** Mark the top N (e.g. qualifiers) */
    highlight?: number
    /** Matches of this table, to show recent form */
    matches?: MatchRow[]
    /** Gold badge for rank 1 */
    medals?: boolean
  }>(), { variant: 'league', highlight: 0, matches: undefined, medals: false })

  const { t } = useI18n()
  const { smAndUp, mdAndUp, lgAndUp } = useDisplay()
  const FORM_COLOR = { w: 'success', d: 'grey', l: 'error' } as const

  /** Last 5 results per participant, oldest first: w / d / l */
  const form = computed(() => {
    const map = new Map<string, Array<'w' | 'd' | 'l'>>()
    const finished = (props.matches ?? [])
      .filter(m => m.status === 'finished' && m.result)
      .toSorted((a, b) => a.round - b.round || a.updated_at.localeCompare(b.updated_at))
    for (const m of finished) {
      for (const [ids, side] of [[m.home_ids, 'home'], [m.away_ids, 'away']] as const) {
        const r: 'w' | 'd' | 'l' = m.result === 'draw' ? 'd' : (m.result === side ? 'w' : 'l')
        for (const id of ids) {
          map.set(id, [...(map.get(id) ?? []), r].slice(-5))
        }
      }
    }
    return map
  })
</script>

<style scoped>
  /* Lets the name cell take the remaining width and truncate */
  .standings__name { max-width: 0; }
</style>
