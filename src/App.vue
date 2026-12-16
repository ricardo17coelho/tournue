<template>
  <v-app>
    <AppBar v-if="!route.meta.bare" />

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar-queue v-model="toasts.queue" location="bottom right" timeout="4000" />

    <v-snackbar
      color="primary"
      location="bottom"
      :model-value="updateAvailable"
      timeout="-1"
    >
      {{ t('update.available') }}
      <template #actions>
        <v-btn variant="text" @click="reload">{{ t('update.reload') }}</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useRoute } from 'vue-router'
  import AppBar from '@/components/AppBar.vue'
  import { useVersionCheck } from '@/composables/useVersionCheck'
  import { useAuthStore } from '@/stores/auth'
  import { useToasts } from '@/stores/toasts'

  const route = useRoute()
  const { t } = useI18n()
  const { updateAvailable, reload } = useVersionCheck()
  const toasts = useToasts()
  void useAuthStore().init()
</script>

<style>
  .tabular { font-variant-numeric: tabular-nums; }
</style>
