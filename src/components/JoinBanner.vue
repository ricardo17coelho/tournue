<template>
  <div v-if="myEntry || open" class="d-flex flex-wrap align-center ga-4 pa-4 pa-sm-5 mt-4 bg-surface border rounded-xl" :class="myEntry ? 'border-primary' : 'border-accent'">
    <v-avatar :color="myEntry ? 'primary' : 'accent'" rounded="lg" size="44" variant="tonal">
      <v-icon :icon="myEntry ? mdiCheckDecagramOutline : mdiDoorOpen" />
    </v-avatar>

    <div class="flex-1-1-0">
      <template v-if="myEntry">
        <div class="font-weight-bold">{{ t('join.registeredAs', { name: myEntry.name }) }}</div>

        <div class="text-body-medium text-medium-emphasis">
          {{ myEntry.registration_status === 'pending' ? t('join.pendingTitle') : t(`registration.states.${live.stateOf(myEntry)}`) }}
        </div>
      </template>

      <template v-else>
        <div class="font-weight-bold">{{ t('registration.statusOpen') }}</div>
        <div class="text-body-medium text-medium-emphasis">{{ t(`registration.modes.${tournament.registration_mode}.text`) }}</div>
      </template>
    </div>

    <v-btn
      :append-icon="mdiArrowRight"
      :color="myEntry ? 'primary' : 'accent'"
      :to="`/t/${tournament.slug}/join`"
      :variant="myEntry ? 'tonal' : 'flat'"
    >{{ myEntry ? t('join.manage') : t('join.joinButton') }}</v-btn>
  </div>
</template>

<script setup lang="ts">
  import type { LiveTournament } from '@/composables/useLiveTournament'
  import type { TournamentRow } from '@/lib/database.types'
  import { mdiArrowRight, mdiCheckDecagramOutline, mdiDoorOpen } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useAuthStore } from '@/stores/auth'

  const props = defineProps<{ tournament: TournamentRow, live: LiveTournament }>()
  const { t } = useI18n()
  const auth = useAuthStore()

  const open = computed(() => props.tournament.status === 'registration' && props.tournament.registration_mode !== 'closed')
  const myEntry = computed(() => {
    const uid = auth.user?.id
    const mine = uid ? props.live.members.value.find(m => m.user_id === uid) : undefined
    return mine ? props.live.participantsById.value.get(mine.participant_id) : undefined
  })
</script>
