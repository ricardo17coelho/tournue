<template>
  <v-table class="tabular" density="compact">
    <thead>
      <tr>
        <th class="text-right" style="width: 3rem">#</th>
        <th>{{ t('standings.name') }}</th>
        <th class="text-right" :title="t('standings.playedLong')">{{ t('standings.played') }}</th>

        <template v-if="variant === 'league'">
          <th class="text-right">{{ t('standings.won') }}</th>
          <th class="text-right">{{ t('standings.drawn') }}</th>
          <th class="text-right">{{ t('standings.lost') }}</th>
          <th class="text-right d-none d-sm-table-cell">{{ t('standings.score') }}</th>
          <th class="text-right">{{ t('standings.diff') }}</th>
          <th class="text-right font-weight-bold">{{ t('standings.points') }}</th>
        </template>

        <template v-else>
          <th class="text-right">{{ t('standings.won') }}</th>
          <th class="text-right font-weight-bold">{{ t('standings.pointsScored') }}</th>
        </template>
      </tr>
    </thead>

    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td class="text-right text-medium-emphasis">{{ row.rank }}</td>

        <td class="text-truncate" style="max-width: 16rem">
          <v-icon v-if="row.rank <= highlight" color="primary" :icon="mdiCircleMedium" size="small" />
          {{ nameOf([row.id]) }}
        </td>

        <td class="text-right">{{ row.played }}</td>

        <template v-if="variant === 'league'">
          <td class="text-right">{{ row.won }}</td>
          <td class="text-right">{{ row.drawn }}</td>
          <td class="text-right">{{ row.lost }}</td>
          <td class="text-right d-none d-sm-table-cell">{{ row.scored }}:{{ row.conceded }}</td>
          <td class="text-right">{{ row.difference > 0 ? '+' : '' }}{{ row.difference }}</td>
          <td class="text-right font-weight-bold">{{ row.points }}</td>
        </template>

        <template v-else>
          <td class="text-right">{{ row.won }}</td>
          <td class="text-right font-weight-bold">{{ row.scored }}</td>
        </template>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
  import type { StandingRow } from '@/engine'
  import { mdiCircleMedium } from '@mdi/js'
  import { useI18n } from 'vue-i18n'

  withDefaults(defineProps<{
    rows: StandingRow[]
    nameOf: (ids: readonly string[]) => string
    /** league: W/D/L/diff/points – individual: points scored (Americano) */
    variant?: 'league' | 'individual'
    /** Mark the top N (e.g. qualifiers) */
    highlight?: number
  }>(), { variant: 'league', highlight: 0 })

  const { t } = useI18n()
</script>
