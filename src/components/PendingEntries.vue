<template>
  <div class="bg-surface border border-accent rounded-xl mb-6">
    <div class="d-flex align-center ga-3 pa-4 pb-2">
      <v-avatar color="accent" rounded="lg" size="40" variant="tonal"><v-icon :icon="mdiAccountClockOutline" /></v-avatar>

      <div class="flex-grow-1">
        <div class="text-title-medium font-weight-bold">{{ t('registration.pending') }} ({{ pending.length }})</div>
        <div class="text-body-small text-medium-emphasis">{{ t('registration.pendingHint') }}</div>
      </div>
    </div>

    <div v-if="pending.length === 0" class="px-4 pb-4 text-body-medium text-medium-emphasis">{{ t('registration.noPending') }}</div>

    <div v-for="p in pending" :key="p.id" class="d-flex flex-wrap align-center ga-3 px-4 py-3 border-t">
      <TeamAvatar :names="[p.name]" :size="32" :urls="[p.avatar_url]" />

      <v-sheet class="flex-1-1-0 overflow-hidden bg-transparent" min-width="140">
        <div class="font-weight-medium text-truncate">{{ p.name }}</div>
        <EntryMembers :bounds="bounds" :members="membersOf.get(p.id) ?? []" />
      </v-sheet>

      <div class="d-flex ga-2">
        <v-btn
          color="success"
          :prepend-icon="mdiCheck"
          size="small"
          variant="flat"
          @click="toasts.guard(() => setEntryStatus(p.id, 'confirmed'))"
        >{{ t('registration.approve') }}</v-btn>

        <v-btn
          color="error"
          :prepend-icon="mdiClose"
          size="small"
          variant="tonal"
          @click="toasts.guard(() => setEntryStatus(p.id, 'rejected'))"
        >{{ t('registration.reject') }}</v-btn>
      </div>
    </div>

    <template v-if="rejected.length > 0">
      <div class="px-4 pt-4 pb-1 border-t">
        <div class="text-title-small font-weight-bold">{{ t('registration.rejected') }} ({{ rejected.length }})</div>
        <div class="text-body-small text-medium-emphasis">{{ t('registration.rejectedHint') }}</div>
      </div>

      <div v-for="p in rejected" :key="p.id" class="d-flex align-center ga-3 px-4 py-2">
        <TeamAvatar class="opacity-60" :names="[p.name]" :size="28" :urls="[p.avatar_url]" />
        <div class="flex-1-1-0 text-truncate text-medium-emphasis text-decoration-line-through">{{ p.name }}</div>

        <v-btn
          :icon="mdiRestore"
          size="small"
          :title="t('registration.unreject')"
          variant="text"
          @click="toasts.guard(() => setEntryStatus(p.id, 'pending'))"
        />

        <v-btn
          :icon="mdiDeleteOutline"
          size="small"
          :title="t('common.delete')"
          variant="text"
          @click="toasts.guard(() => removeParticipant(p.id))"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
  import type { ParticipantMemberRow, ParticipantRow } from '@/lib/database.types'
  import type { SizeBounds } from '@/lib/registration'
  import { mdiAccountClockOutline, mdiCheck, mdiClose, mdiDeleteOutline, mdiRestore } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { setEntryStatus } from '@/services/registration'
  import { removeParticipant } from '@/services/tournaments'
  import { useToasts } from '@/stores/toasts'
  import EntryMembers from './EntryMembers.vue'
  import TeamAvatar from './TeamAvatar.vue'

  defineProps<{
    pending: ParticipantRow[]
    rejected: ParticipantRow[]
    membersOf: Map<string, ParticipantMemberRow[]>
    bounds: SizeBounds
  }>()

  const { t } = useI18n()
  const toasts = useToasts()
</script>
