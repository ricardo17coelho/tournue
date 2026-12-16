<template>
  <section>
    <!-- Knockout -->
    <BracketView
      v-if="view.isBracket"
      :clickable="editable"
      :matches="view.matches"
      :name-of="nameOf"
      @select="emit('select', $event)"
    />

    <template v-else>
      <v-row>
        <v-col v-for="group in view.groups" :key="group.id ?? 'all'" cols="12" :md="view.groups.length > 1 ? 6 : 12">
          <v-card variant="flat">
            <v-card-title class="text-subtitle-1 font-weight-bold">
              {{ view.groups.length > 1 ? t('stage.group', { name: group.name }) : t('stage.standings') }}
            </v-card-title>

            <StandingsTable
              :highlight="qualifiers"
              :name-of="nameOf"
              :rows="group.standings"
              :variant="view.individual ? 'individual' : 'league'"
            />
          </v-card>
        </v-col>
      </v-row>

      <div v-for="round in view.rounds" :key="round" class="mt-6">
        <div class="text-overline text-medium-emphasis">{{ t('stage.round', { n: round }) }}</div>

        <v-row dense>
          <v-col
            v-for="m in view.matches.filter(x => x.round === round)"
            :key="m.id"
            cols="12"
            lg="4"
            sm="6"
          >
            <MatchCard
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
