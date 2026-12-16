<template>
  <div class="screen pa-6 d-flex flex-column">
    <header v-if="tournament" class="d-flex align-center ga-4 mb-6">
      <v-icon :icon="sportIcon(getSport(tournament.sport).icon)" size="56" />
      <h1 class="text-h3 font-weight-black flex-grow-1 text-truncate">{{ tournament.name }}</h1>
      <LiveBadge :status="live.status.value" :viewers="live.viewers.value" />
      <QrcodeVue v-if="tournament" class="bg-white pa-2 rounded" :size="120" :value="publicUrl(tournament.slug)" />
    </header>

    <v-row v-if="current" class="flex-grow-1">
      <v-col v-if="!current.isBracket" cols="12" lg="6">
        <div v-for="g in current.groups" :key="g.id ?? 'all'" class="mb-6">
          <h2 class="text-h5 font-weight-bold mb-2">{{ current.groups.length > 1 ? t('stage.group', { name: g.name }) : current.stage.name }}</h2>
          <StandingsTable class="text-h6" :name-of="live.nameOf" :rows="g.standings" :variant="current.individual ? 'individual' : 'league'" />
        </div>
      </v-col>

      <v-col cols="12" :lg="current.isBracket ? 12 : 6">
        <template v-if="current.isBracket">
          <BracketView :matches="current.matches" :name-of="live.nameOf" />
        </template>

        <template v-else>
          <h2 class="text-h5 font-weight-bold mb-2">{{ t('screen.upNext') }}</h2>

          <v-row dense>
            <v-col v-for="m in upcoming" :key="m.id" cols="12" md="6">
              <MatchCard :location-name="live.locations.value.find(l => l.id === m.location_id)?.name" :match="m" :name-of="live.nameOf" />
            </v-col>
          </v-row>

          <h2 v-if="recent.length > 0" class="text-h5 font-weight-bold mt-6 mb-2">{{ t('screen.results') }}</h2>

          <v-row dense>
            <v-col v-for="m in recent" :key="m.id" cols="12" md="6">
              <MatchCard :match="m" :name-of="live.nameOf" />
            </v-col>
          </v-row>
        </template>
      </v-col>
    </v-row>

    <v-empty-state v-else-if="tournament" :text="t('live.noScheduleText')" :title="t('live.noSchedule')" />
  </div>
</template>

<script setup lang="ts">
  import QrcodeVue from 'qrcode.vue'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import BracketView from '@/components/BracketView.vue'
  import LiveBadge from '@/components/LiveBadge.vue'
  import MatchCard from '@/components/MatchCard.vue'
  import StandingsTable from '@/components/StandingsTable.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'
  import { getSport } from '@/engine'
  import { publicUrl, sportIcon } from '@/lib/ui'

  definePage({ meta: { bare: true } })

  const { t } = useI18n()
  const route = useRoute('/t/[slug]/screen')
  const live = useLiveTournament({ slug: () => route.params.slug })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)

  /** The stage being played: the first one with unfinished matches, else the last. */
  const current = computed(() => views.value.find(v => !v.finished) ?? views.value.at(-1))
  const upcoming = computed(() => (current.value?.matches ?? [])
    .filter(m => m.status === 'live' || m.status === 'scheduled')
    .toSorted((a, b) => Number(b.status === 'live') - Number(a.status === 'live') || a.round - b.round || a.position - b.position)
    .slice(0, 8))
  const recent = computed(() => (current.value?.matches ?? [])
    .filter(m => m.status === 'finished')
    .toSorted((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 4))
</script>

<style scoped>
  .screen { min-height: 100vh; }
</style>
