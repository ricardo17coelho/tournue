<template>
  <section>
    <BracketView
      v-if="view.isBracket"
      :clickable="editable"
      :matches="view.matches"
      :name-of="nameOf"
      @select="emit('select', $event)"
    />

    <template v-else>
      <v-row>
        <v-col v-for="group in view.groups" :key="group.id ?? 'all'" cols="12" :xl="view.groups.length > 1 ? 6 : 12">
          <div class="bg-surface border rounded-xl overflow-hidden">
            <div class="d-flex align-center ga-3 px-4 pt-4 pb-1">
              <v-avatar
                v-if="view.groups.length > 1"
                class="font-display font-weight-black"
                color="primary"
                rounded="lg"
                size="32"
              >{{ group.name }}</v-avatar>

              <div class="text-title-medium font-weight-bold">
                {{ view.groups.length > 1 ? t('stage.group', { name: group.name }) : t('stage.standings') }}
              </div>
            </div>

            <StandingsTable
              :highlight="qualifiers"
              :matches="group.matches"
              :medals="view.finished"
              :name-of="nameOf"
              :rows="group.standings"
              :variant="view.individual ? 'individual' : 'league'"
            />
          </div>
        </v-col>
      </v-row>

      <div v-for="round in view.rounds" :key="round" class="mt-8">
        <div class="d-flex align-center ga-3 mb-3">
          <span class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary text-no-wrap">{{ t('stage.round', { n: round }) }}</span>
          <v-divider />

          <span class="text-body-small text-medium-emphasis tabular">
            {{ view.matches.filter(x => x.round === round && x.status === 'finished').length }}/{{ view.matches.filter(x => x.round === round).length }}
          </span>
        </div>

        <v-row dense>
          <v-col
            v-for="m in view.matches.filter(x => x.round === round)"
            :key="m.id"
            cols="12"
            lg="3"
            md="4"
            sm="6"
          >
            <MatchCard
              class="h-100"
              :clickable="editable"
              :label="groupLabel(m.group_id)"
              :location-name="locationName(m.location_id)"
              :match="m"
              :name-of="nameOf"
              @select="emit('select', $event)"
            />
          </v-col>
        </v-row>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
  import type { StageView } from '@/composables/useStageViews'
  import type { LocationRow, MatchRow } from '@/lib/database.types'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { stageSettings } from '@/lib/settings'
  import BracketView from './BracketView.vue'
  import MatchCard from './MatchCard.vue'
  import StandingsTable from './StandingsTable.vue'

  const props = defineProps<{
    view: StageView
    nameOf: (ids: readonly string[], fallback?: string) => string
    locations?: LocationRow[]
    editable?: boolean
  }>()
  const emit = defineEmits<{ select: [match: MatchRow] }>()
  const { t } = useI18n()

  const qualifiers = computed(() => stageSettings(props.view.stage.settings).qualifiersPerGroup ?? 0)
  function groupLabel (id: string | null) {
    if (!id || props.view.groups.length <= 1) {
      return
    }
    const g = props.view.groups.find(x => x.id === id)
    return g ? t('stage.group', { name: g.name }) : undefined
  }
  const locationName = (id: string | null) => props.locations?.find(l => l.id === id)?.name
</script>
