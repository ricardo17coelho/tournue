<template>
  <v-chip
    :class="['font-weight-bold text-no-wrap', { 't-glass-btn': glass && status !== 'live' }]"
    :color="status === 'live' ? 'live' : undefined"
    rounded="pill"
    size="small"
    :variant="status === 'live' ? 'flat' : 'tonal'"
  >
    <span v-if="status === 'live'" class="t-live-dot me-2" />

    <v-progress-circular
      v-else
      class="me-2"
      indeterminate
      size="12"
      width="2"
    />
    {{ status === 'live' ? t('live.live') : t('live.connecting') }}

    <template v-if="status === 'live' && viewers > 0">
      <v-divider class="opacity-50 mx-2" length="12" vertical />
      <v-icon class="me-1" :icon="mdiEyeOutline" size="14" />
      <span class="tabular font-weight-medium">{{ viewers }}</span>
    </template>
  </v-chip>
</template>

<script setup lang="ts">
  import type { LiveStatus } from '@/composables/useLiveTournament'
  import { mdiEyeOutline } from '@mdi/js'
  import { useI18n } from 'vue-i18n'

  /** glass: for use on top of a gradient header */
  defineProps<{ status: LiveStatus, viewers: number, glass?: boolean }>()
  const { t } = useI18n()
</script>
