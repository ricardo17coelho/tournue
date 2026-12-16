<template>
  <p v-if="block.type === 'p'" class="mb-4"><RichText :text="block.text" /></p>

  <ul v-else-if="block.type === 'list'" class="mb-4 pl-6">
    <li v-for="(item, i) in block.items" :key="i" class="mb-1"><RichText :text="item" /></li>
  </ul>

  <ol v-else-if="block.type === 'steps'" class="help-steps mb-4">
    <li v-for="(item, i) in block.items" :key="i" class="d-flex ga-3 mb-3">
      <v-avatar color="primary" size="28" variant="flat"><span class="text-body-2 font-weight-bold">{{ i + 1 }}</span></v-avatar>
      <div class="pt-1"><RichText :text="item" /></div>
    </li>
  </ol>

  <v-alert
    v-else-if="block.type === 'tip' || block.type === 'warn' || block.type === 'soon'"
    class="mb-4"
    density="compact"
    :icon="alert.icon"
    :type="alert.type"
    variant="tonal"
  >
    <v-chip
      v-if="block.type === 'soon'"
      class="mr-2"
      color="secondary"
      size="x-small"
      variant="flat"
    >{{ labels.soon }}</v-chip>

    <RichText :text="block.text" />
  </v-alert>

  <v-table v-else-if="block.type === 'table'" class="help-table mb-4" density="compact">
    <thead><tr><th v-for="hd in block.head" :key="hd">{{ hd }}</th></tr></thead>

    <tbody>
      <tr v-for="(row, i) in block.rows" :key="i">
        <td v-for="(cell, j) in row" :key="j" :class="{ 'font-weight-medium text-no-wrap': j === 0 }"><RichText :text="cell" /></td>
      </tr>
    </tbody>
  </v-table>

  <v-card v-else-if="block.type === 'example'" class="mb-4" variant="outlined">
    <v-card-item :prepend-icon="mdiLightbulbOnOutline" :title="block.title" />

    <v-card-text class="pt-0">
      <div v-for="(line, i) in block.lines" :key="i" class="font-monospace text-body-2"><RichText :text="line" /></div>
    </v-card-text>
  </v-card>

  <HelpSportsTable v-else-if="block.type === 'generated' && block.name === 'sports'" class="mb-4" :labels="labels" />
  <HelpTiebreakers v-else-if="block.type === 'generated' && block.name === 'tiebreakers'" class="mb-4" :labels="labels" />
</template>

<script setup lang="ts">
  import type { HelpBlock, HelpContent } from '@/help/types'
  import { mdiAlertOutline, mdiLightbulbOnOutline, mdiRocketLaunchOutline } from '@mdi/js'
  import { computed } from 'vue'
  import HelpSportsTable from './HelpSportsTable.vue'
  import HelpTiebreakers from './HelpTiebreakers.vue'
  import RichText from './RichText.vue'

  const props = defineProps<{ block: HelpBlock, labels: HelpContent['labels'] }>()

  const alert = computed(() => {
    switch (props.block.type) {
      case 'warn': {
        return { type: 'warning' as const, icon: mdiAlertOutline }
      }
      case 'soon': {
        return { type: 'info' as const, icon: mdiRocketLaunchOutline }
      }
      default: {
        return { type: 'success' as const, icon: mdiLightbulbOnOutline }
      }
    }
  })
</script>

<style scoped>
  .help-steps { list-style: none; padding: 0; }
  .help-table td { vertical-align: top; padding-top: 8px !important; padding-bottom: 8px !important; }
</style>
