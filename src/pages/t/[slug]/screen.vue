<template>
  <div class="screen d-flex flex-column">
    <header v-if="tournament" class="position-relative overflow-hidden d-flex align-center ga-6 px-8 py-6 text-white" :style="{ background: categoryGradient(getSport(tournament.sport).category) }">
      <v-icon class="screen__watermark position-absolute opacity-10" :icon="sportIcon(getSport(tournament.sport).icon)" />
      <v-avatar class="t-glass-btn" rounded="xl" size="76"><v-icon :icon="sportIcon(getSport(tournament.sport).icon)" size="44" /></v-avatar>

      <div class="flex-1-1-0 overflow-hidden">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase opacity-80">{{ t(`sports.${getSport(tournament.sport).key}`) }}<template v-if="current"> · {{ current.stage.name }}</template></div>
        <h1 class="text-display-small font-display font-weight-black text-truncate">{{ tournament.name }}</h1>
      </div>

      <LiveBadge glass :status="live.status.value" :viewers="live.viewers.value" />

      <div class="bg-white rounded-lg pa-2 pb-1 text-center flex-shrink-0">
        <QrcodeVue :size="104" :value="joinOpen ? joinUrl(tournament.slug) : publicUrl(tournament.slug)" />
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase">{{ joinOpen ? t('screen.scanJoin') : t('screen.scan') }}</div>
      </div>
    </header>

    <div class="pa-6 flex-grow-1">
      <v-row v-if="current">
        <v-col v-if="!current.isBracket" cols="12" lg="6">
          <div v-for="g in current.groups" :key="g.id ?? 'all'" class="bg-surface border rounded-xl pa-4 mb-6">
            <h2 class="text-headline-small font-display font-weight-black mb-3">{{ current.groups.length > 1 ? t('stage.group', { name: g.name }) : t('stage.standings') }}</h2>

            <StandingsTable
              :highlight="qualifiers"
              :matches="g.matches"
              :medals="current.finished"
              :name-of="live.nameOf"
              :rows="g.standings"
              :variant="current.individual ? 'individual' : 'league'"
            />
          </div>
        </v-col>

        <v-col cols="12" :lg="current.isBracket ? 12 : 6">
          <BracketView v-if="current.isBracket" :matches="current.matches" :name-of="live.nameOf" />

          <template v-else>
            <h2 class="d-flex align-center ga-3 text-headline-small font-display font-weight-black mb-3"><span class="t-live-dot text-live" />{{ t('screen.upNext') }}</h2>

            <v-row dense>
              <v-col v-for="m in upcoming" :key="m.id" cols="12" xl="6">
                <MatchCard :location-name="live.locations.value.find(l => l.id === m.location_id)?.name" :match="m" :name-of="live.nameOf" />
              </v-col>
            </v-row>

            <template v-if="recent.length > 0">
              <h2 class="text-headline-small font-display font-weight-black mt-8 mb-3">{{ t('screen.results') }}</h2>

              <v-row dense>
                <v-col v-for="m in recent" :key="m.id" cols="12" xl="6">
                  <MatchCard :match="m" :name-of="live.nameOf" />
                </v-col>
              </v-row>
            </template>
          </template>
        </v-col>
      </v-row>

      <v-empty-state v-else-if="tournament" :text="t('live.noScheduleText')" :title="t('live.noSchedule')" />
    </div>

    <footer class="d-flex align-center justify-space-between px-8 py-3 border-t font-weight-semibold">
      <AppLogo :size="22" />

      <div class="d-flex align-center ga-2">
        <span v-if="tournament" class="text-medium-emphasis">{{ publicUrl(tournament.slug).replace(/^https?:\/\//, '') }}</span>
        <ThemeSwitcher />
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
  import QrcodeVue from 'qrcode.vue'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import AppLogo from '@/components/AppLogo.vue'
  import BracketView from '@/components/BracketView.vue'
  import LiveBadge from '@/components/LiveBadge.vue'
  import MatchCard from '@/components/MatchCard.vue'
  import StandingsTable from '@/components/StandingsTable.vue'
  import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
  import { useLiveTournament } from '@/composables/useLiveTournament'
  import { useStageViews } from '@/composables/useStageViews'
  import { getSport } from '@/engine'
  import { joinUrl } from '@/lib/registration'
  import { stageSettings } from '@/lib/settings'
  import { categoryGradient, publicUrl, sportIcon } from '@/lib/ui'

  definePage({ meta: { bare: true } })

  const { t } = useI18n()
  const route = useRoute('/t/[slug]/screen')
  const live = useLiveTournament({ slug: () => route.params.slug })
  const views = useStageViews(live)
  const tournament = computed(() => live.tournament.value)
  /** Open registration: the QR code lets people join (invite codes stay private). */
  const joinOpen = computed(() => tournament.value?.status === 'registration' && tournament.value.registration_mode === 'open')

  /** The stage being played: the first one with unfinished matches, else the last. */
  const current = computed(() => views.value.find(v => !v.finished) ?? views.value.at(-1))
  const qualifiers = computed(() => current.value ? stageSettings(current.value.stage.settings).qualifiersPerGroup ?? 0 : 0)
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
  .screen { min-height: 100vh; background: radial-gradient(1200px 600px at 10% -10%, rgb(52 211 153 / 0.12), transparent 60%), radial-gradient(900px 500px at 110% 0%, rgb(99 102 241 / 0.12), transparent 60%), rgb(var(--v-theme-background)); }
  .screen__watermark { right: 180px; top: -40px; font-size: 220px !important; width: 220px; height: 220px; }
</style>
