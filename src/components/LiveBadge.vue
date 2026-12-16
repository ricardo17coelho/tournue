<template>
  <v-chip
    :color="status === 'live' ? 'live' : 'grey'"
    :prepend-icon="mdiCircleMedium"
    size="small"
    variant="flat"
  >
    {{ status === 'live' ? t('live.live') : t('live.connecting') }}
    <template v-if="status === 'live' && viewers > 0">· {{ t('live.watching', { n: viewers }, viewers) }}</template>
  </v-chip>
</template>

<script setup lang="ts">
  import type { LiveStatus } from '@/composables/useLiveTournament'
  import { mdiCircleMedium } from '@mdi/js'
  import { useI18n } from 'vue-i18n'

  defineProps<{ status: LiveStatus, viewers: number }>()
  const { t } = useI18n()
</script>
