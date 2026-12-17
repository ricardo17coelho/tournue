<template>
  <div class="bg-surface border rounded-xl pa-5 pa-sm-6">
    <div class="d-flex align-center ga-3 mb-5">
      <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="mdiClipboardAccountOutline" /></v-avatar>

      <div>
        <div class="text-title-large font-weight-bold">{{ t('registration.title') }}</div>
        <div class="text-body-medium text-medium-emphasis">{{ t('registration.subtitle') }}</div>
      </div>
    </div>

    <v-alert
      class="mb-6"
      :color="isOpen ? 'success' : undefined"
      :icon="isOpen ? mdiDoorOpen : mdiDoorClosedLock"
      rounded="lg"
      variant="tonal"
    >
      <div class="font-weight-bold">{{ isOpen ? t('registration.statusOpen') : t('registration.statusClosed') }}</div>
      <div class="text-body-medium">{{ statusHint }}</div>

      <div v-if="tournament.status === 'draft' || tournament.status === 'registration'" class="d-flex flex-wrap align-center ga-3 mt-3">
        <v-btn
          v-if="tournament.status === 'draft'"
          color="success"
          :disabled="tournament.registration_mode === 'closed'"
          :prepend-icon="mdiDoorOpen"
          variant="flat"
          @click="save({ status: 'registration' })"
        >{{ t('registration.open') }}</v-btn>

        <v-btn
          v-else
          :prepend-icon="mdiDoorClosedLock"
          variant="tonal"
          @click="save({ status: 'draft' })"
        >{{ t('registration.close') }}</v-btn>

        <span class="text-body-medium font-weight-medium tabular">{{ entriesLabel }}</span>
      </div>
    </v-alert>

    <div class="text-title-small font-weight-bold mb-3">{{ t('registration.mode') }}</div>

    <v-item-group class="mb-6" mandatory :model-value="tournament.registration_mode" @update:model-value="save({ registration_mode: $event })">
      <v-row dense>
        <v-item v-for="m in MODES" :key="m.value" v-slot="{ isSelected, toggle }" :value="m.value">
          <v-col cols="12" sm="4">
            <v-card
              class="d-flex flex-column align-start ga-1 pa-3 h-100 border-md t-lift"
              :class="isSelected ? 'border-primary border-opacity-100' : ''"
              :color="isSelected ? 'primary' : undefined"
              rounded="lg"
              :variant="isSelected ? 'tonal' : 'outlined'"
              @click="toggle"
            >
              <v-icon class="mb-1" :icon="m.icon" size="22" />
              <span class="font-weight-bold">{{ t(`registration.modes.${m.value}.name`) }}</span>
              <span class="text-body-small text-medium-emphasis">{{ t(`registration.modes.${m.value}.text`) }}</span>

              <v-icon
                v-if="isSelected"
                class="position-absolute top-0 right-0 ma-2"
                color="primary"
                :icon="mdiCheckCircle"
                size="18"
              />
            </v-card>
          </v-col>
        </v-item>
      </v-row>
    </v-item-group>

    <div class="text-title-small font-weight-bold mb-3">{{ t('registration.entryKind') }}</div>

    <v-btn-toggle
      class="t-segmented bg-surface border rounded-lg pa-1 mb-2"
      color="primary"
      density="comfortable"
      :disabled="kindLocked"
      mandatory
      :model-value="tournament.entry_kind"
      variant="text"
      @update:model-value="save({ entry_kind: $event })"
    >
      <v-btn v-for="k in kinds" :key="k" :value="k">{{ t(`participants.kinds.${k}`) }}</v-btn>
    </v-btn-toggle>

    <div v-if="kindLocked" class="text-body-small text-medium-emphasis mb-2">{{ t('registration.entryKindLocked') }}</div>

    <v-row class="mt-3" dense>
      <template v-if="tournament.entry_kind === 'team'">
        <v-col cols="12" sm="4">
          <v-number-input
            v-model="teamMin"
            :label="t('registration.teamMin')"
            :max="50"
            :min="1"
          />
        </v-col>

        <v-col cols="12" sm="4">
          <v-number-input
            v-model="teamMax"
            clearable
            :error-messages="teamMax !== null && teamMax < teamMin ? t('registration.teamMaxError') : undefined"
            :label="t('registration.teamMax')"
            :max="50"
            :min="1"
            persistent-placeholder
            :placeholder="t('registration.noLimit')"
          />
        </v-col>
      </template>

      <v-col cols="12" :sm="tournament.entry_kind === 'team' ? 4 : 6">
        <v-number-input
          v-model="maxEntries"
          clearable
          :label="t('registration.maxParticipants')"
          :max="1024"
          :min="2"
          persistent-placeholder
          :placeholder="t('registration.noLimit')"
        />
      </v-col>
    </v-row>

    <v-divider class="my-4" />

    <v-switch
      color="primary"
      :hint="t('registration.requireApprovalHint')"
      inset
      :label="t('registration.requireApproval')"
      :model-value="tournament.require_approval"
      persistent-hint
      @update:model-value="save({ require_approval: !!$event })"
    />

    <v-switch
      class="mt-2"
      color="primary"
      :hint="t('registration.requireAccountHint')"
      inset
      :label="t('registration.requireAccount')"
      :model-value="tournament.require_account"
      persistent-hint
      @update:model-value="save({ require_account: !!$event })"
    />

    <v-switch
      v-if="tournament.entry_kind !== 'player'"
      class="mt-2"
      color="primary"
      :hint="t('registration.showTeamListHint')"
      inset
      :label="t('registration.showTeamList')"
      :model-value="tournament.show_team_list"
      persistent-hint
      @update:model-value="save({ show_team_list: !!$event })"
    />
  </div>
</template>

<script setup lang="ts">
  import type { Database, TournamentRow } from '@/lib/database.types'
  import { mdiCheckCircle, mdiClipboardAccountOutline, mdiDoorClosedLock, mdiDoorOpen, mdiEarth, mdiLockOutline, mdiTicketConfirmationOutline } from '@mdi/js'
  import { watchDebounced } from '@vueuse/core'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { getSport } from '@/engine'
  import { updateTournament } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'

  const props = defineProps<{
    tournament: TournamentRow
    /** entries (pending or confirmed) */
    entries: number
    /** players have joined with accounts: the entry kind can no longer change */
    kindLocked: boolean
  }>()

  const { t } = useI18n()
  const toasts = useToasts()

  const MODES = [
    { value: 'closed', icon: mdiLockOutline },
    { value: 'invite', icon: mdiTicketConfirmationOutline },
    { value: 'open', icon: mdiEarth },
  ] as const

  const kinds = computed(() => {
    const list = getSport(props.tournament.sport).participantKinds
    // keep the current value selectable even if the sport preset does not list it
    return list.includes(props.tournament.entry_kind) ? list : [props.tournament.entry_kind, ...list]
  })

  const isOpen = computed(() => props.tournament.status === 'registration' && props.tournament.registration_mode !== 'closed')

  const statusHint = computed(() => {
    const { status, registration_mode: mode } = props.tournament
    if (status !== 'draft' && status !== 'registration') {
      return t('registration.statusHintStarted')
    }
    if (mode === 'closed') {
      return t('registration.statusHintClosedMode')
    }
    return status === 'draft' ? t('registration.statusHintDraft') : t(`registration.modes.${mode}.text`)
  })

  const entriesLabel = computed(() => props.tournament.max_participants
    ? t('registration.entriesOf', { n: props.entries, max: props.tournament.max_participants })
    : t('registration.entries', { n: props.entries }, props.entries))

  async function save (patch: Database['public']['Tables']['tournaments']['Update']) {
    await toasts.guard(() => updateTournament(props.tournament.id, patch))
  }

  // Number fields: local copies, saved shortly after the organiser stops typing
  const teamMin = ref(props.tournament.team_min_size)
  const teamMax = ref<number | null>(props.tournament.team_max_size)
  const maxEntries = ref<number | null>(props.tournament.max_participants)

  watch(() => props.tournament, tr => {
    teamMin.value = tr.team_min_size
    teamMax.value = tr.team_max_size
    maxEntries.value = tr.max_participants
  })

  watchDebounced([teamMin, teamMax, maxEntries], ([min, max, entries]) => {
    const tr = props.tournament
    if (!min || (max !== null && max < min)) {
      return
    }
    if (min === tr.team_min_size && max === tr.team_max_size && entries === tr.max_participants) {
      return
    }
    void save({ team_min_size: min, team_max_size: max, max_participants: entries })
  }, { debounce: 600 })
</script>
