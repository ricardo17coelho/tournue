<template>
  <v-empty-state
    :action-text="t('notFound.back')"
    :icon="mdiMapMarkerQuestion"
    :text="t('notFound.text')"
    title="404"
    @click:action="router.push('/')"
  />
</template>

<script setup lang="ts">
  import { mdiMapMarkerQuestion } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'

  const { t } = useI18n()
  const router = useRouter()
</script>
