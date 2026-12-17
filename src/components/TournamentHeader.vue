<template>
  <header
    :class="['t-header position-relative overflow-hidden text-white rounded-xl elevation-6', compact ? 'pa-5' : 'pa-5 pa-sm-7']"
    :style="{ background: categoryGradient(sport.category) }"
  >
    <v-icon class="t-header__watermark position-absolute opacity-10" :icon="sportIcon(sport.icon)" />

    <div class="position-relative d-flex flex-wrap align-center ga-5">
      <v-avatar class="t-glass-btn" rounded="lg" :size="compact ? 52 : 64">
        <v-icon :icon="sportIcon(sport.icon)" :size="compact ? 26 : 34" />
      </v-avatar>

      <div class="t-header__text flex-1-1-0 overflow-hidden">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase opacity-80">
          {{ t(`sports.${sport.key}`) }}<template v-if="tournament.mode !== 'physical'"> · {{ t(`mode.${tournament.mode}`) }}</template>
        </div>

        <h1 :class="['font-display font-weight-black mt-1 mb-2', compact ? 'text-headline-medium text-md-headline-large' : 'text-headline-large text-md-display-small']">{{ tournament.name }}</h1>

        <div class="d-flex flex-wrap ga-4 text-body-medium opacity-90">
          <span v-if="tournament.location" class="d-inline-flex align-center ga-2"><v-icon :icon="mdiMapMarkerOutline" size="16" />{{ tournament.location }}</span>
          <span v-if="tournament.starts_at" class="d-inline-flex align-center ga-2"><v-icon :icon="mdiCalendarBlankOutline" size="16" />{{ d(new Date(tournament.starts_at), 'long') }}</span>
        </div>
      </div>

      <div class="d-flex flex-wrap align-center ga-3">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import type { TournamentRow } from '@/lib/database.types'
  import { mdiCalendarBlankOutline, mdiMapMarkerOutline } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { categoryGradient, sportIcon } from '@/lib/ui'

  const props = defineProps<{ tournament: Pick<TournamentRow, 'name' | 'sport' | 'mode' | 'location' | 'starts_at'>, compact?: boolean }>()
  const { t, d } = useI18n()
  const sport = computed(() => getSport(props.tournament.sport))
</script>

<style scoped>
  /* wrap the actions below the title on phones instead of squeezing it */
  .t-header__text { min-width: 200px; }
  /* Decorative light + stripes over the sport gradient */
  .t-header::before {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background:
      radial-gradient(600px 240px at 100% 0%, rgb(255 255 255 / 0.18), transparent 70%),
      repeating-linear-gradient(115deg, rgb(255 255 255 / 0.035) 0 2px, transparent 2px 22px);
  }
  .t-header__watermark { right: -24px; bottom: -48px; font-size: 220px !important; width: 220px; height: 220px; transform: rotate(-12deg); }
</style>
