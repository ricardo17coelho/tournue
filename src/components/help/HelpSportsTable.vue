<template>
  <v-table class="tabular" density="compact">
    <thead>
      <tr>
        <th>{{ labels.sport }}</th>
        <th>{{ labels.scoring }}</th>
        <th>{{ labels.draws }}</th>
        <th class="text-no-wrap">{{ labels.points }}</th>
        <th>{{ labels.bestOf }}</th>
        <th>{{ labels.formats }}</th>
      </tr>
    </thead>

    <tbody>
      <tr v-for="s in SPORTS" :key="s.key">
        <td class="text-no-wrap"><v-icon class="mr-2" :icon="sportIcon(s.icon)" size="small" />{{ t(`sports.${s.key}`) }}</td>
        <td>{{ labels.scoringKinds[s.scoring] }}</td>
        <td>{{ s.allowDraw ? labels.yes : labels.no }}</td>
        <td class="text-no-wrap">{{ s.points.win }} / {{ s.points.draw }} / {{ s.points.loss }}</td>
        <td>{{ s.sets?.bestOf ?? '–' }}</td>

        <td>
          <span v-for="(f, i) in s.formats" :key="f">
            <span :class="{ 'text-disabled': f === 'double_elimination', 'font-weight-bold': f === s.defaultFormat }">{{ t(`formats.${f}.name`) }}</span>
            <v-icon v-if="f === s.defaultFormat" color="secondary" :icon="mdiStar" size="x-small" />{{ i < s.formats.length - 1 ? ', ' : '' }}
          </span>
        </td>
      </tr>
    </tbody>
  </v-table>

  <p class="text-body-small text-medium-emphasis mt-1">
    <v-icon color="secondary" :icon="mdiStar" size="x-small" /> {{ labels.defaultFormat }} ·
    <span class="text-disabled">{{ t('formats.double_elimination.name') }}</span> = {{ labels.soon }}
  </p>
</template>

<script setup lang="ts">
  import type { HelpContent } from '@/help/types'
  import { mdiStar } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { SPORTS } from '@/engine'
  import { sportIcon } from '@/lib/ui'

  defineProps<{ labels: HelpContent['labels'] }>()
  const { t } = useI18n()
</script>
