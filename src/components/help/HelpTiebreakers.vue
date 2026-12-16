<template>
  <div>
    <v-table class="mb-4" density="compact">
      <thead>
        <tr>
          <th>{{ labels.tiebreaker }}</th>
          <th>{{ labels.meaning }}</th>
          <th>{{ labels.usedBy }}</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="tb in KEYS" :key="tb">
          <td class="font-weight-medium text-no-wrap">{{ labels.tiebreakerNames[tb] }}</td>
          <td>{{ labels.tiebreakers[tb] }}</td>
          <td class="text-body-small">{{ SPORTS.filter(s => s.tiebreakers.includes(tb)).map(s => t(`sports.${s.key}`)).join(', ') }}</td>
        </tr>
      </tbody>
    </v-table>

    <div class="text-title-small mb-2">{{ labels.orderBySport }}</div>

    <v-table density="compact">
      <tbody>
        <tr v-for="group in orders" :key="group.order">
          <td class="text-body-small" style="width: 40%">{{ group.sports }}</td>
          <td>{{ group.order }}</td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
  import type { HelpContent, TiebreakerKey } from '@/help/types'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { SPORTS } from '@/engine'

  const props = defineProps<{ labels: HelpContent['labels'] }>()
  const { t } = useI18n()

  const KEYS: TiebreakerKey[] = ['points', 'head_to_head', 'difference', 'scored', 'wins', 'buchholz']

  /** Sports grouped by identical tiebreaker order. */
  const orders = computed(() => {
    const map = new Map<string, string[]>()
    for (const s of SPORTS) {
      const order = s.tiebreakers.map(tb => props.labels.tiebreakerNames[tb]).join(' → ')
      map.set(order, [...(map.get(order) ?? []), t(`sports.${s.key}`)])
    }
    return [...map].map(([order, sports]) => ({ order, sports: sports.join(', ') }))
  })
</script>
