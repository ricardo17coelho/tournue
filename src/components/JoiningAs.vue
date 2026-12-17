<template>
  <div class="d-flex align-center ga-3 border rounded-lg pa-3">
    <UserAvatar :name="accountName" :size="40" :url="auth.avatarUrl" />

    <div class="flex-1-1-0 overflow-hidden">
      <div class="text-body-small text-medium-emphasis">{{ t('join.joiningAs') }}</div>
      <div class="text-title-medium font-weight-bold text-truncate">{{ accountName }}</div>
    </div>

    <v-btn
      :prepend-icon="mdiAccountEditOutline"
      size="small"
      :to="{ path: '/profile', query: { redirect: route.fullPath } }"
      variant="text"
    >{{ t('join.editProfile') }}</v-btn>
  </div>
</template>

<script setup lang="ts">
  import { mdiAccountEditOutline } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'
  import UserAvatar from './UserAvatar.vue'

  /** Players always play under the name from their profile. */
  defineProps<{ accountName: string }>()
  const { t } = useI18n()
  const route = useRoute()
  const auth = useAuthStore()
</script>
