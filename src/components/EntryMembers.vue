<template>
  <div class="d-flex flex-wrap align-center ga-1 text-body-small text-medium-emphasis">
    <template v-if="members.length > 0">
      <v-icon color="primary" :icon="mdiAccountCheck" size="14" :title="t('registration.account')" />
      <span class="text-truncate">{{ members.map(m => m.display_name).join(', ') }}</span>

      <v-chip
        v-if="bounds.max !== 1"
        class="ms-1 tabular font-weight-bold"
        :color="members.length < bounds.min ? 'warning' : 'success'"
        size="x-small"
        variant="tonal"
      >{{ count }}</v-chip>
    </template>

    <span v-else-if="fallback">{{ fallback }}</span>
  </div>
</template>

<script setup lang="ts">
  import type { ParticipantMemberRow } from '@/lib/database.types'
  import type { SizeBounds } from '@/lib/registration'
  import { mdiAccountCheck } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'

  const props = defineProps<{ members: ParticipantMemberRow[], bounds: SizeBounds, fallback?: string }>()
  const { t } = useI18n()

  const count = computed(() => props.bounds.max === null
    ? t('registration.membersOpen', { n: props.members.length, min: props.bounds.min })
    : t('registration.members', { n: props.members.length, max: props.bounds.max }))
</script>
