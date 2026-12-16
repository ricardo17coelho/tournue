<template>
  <v-app-bar density="comfortable" flat>
    <v-app-bar-title>
      <router-link class="d-flex align-center ga-2 text-decoration-none text-high-emphasis" to="/">
        <img alt="" height="28" src="/favicon.svg" width="28">
        <span class="font-weight-black">{{ APP_NAME }}</span>
      </router-link>
    </v-app-bar-title>

    <template #append>
      <v-btn :icon="mdiHelpCircleOutline" :title="t('nav.help')" to="/help" />
      <ThemeSwitcher />
      <LanguageSwitcher />

      <template v-if="auth.isSignedIn">
        <v-btn class="ml-2" to="/dashboard" variant="text">{{ t('nav.dashboard') }}</v-btn>
        <v-btn :icon="mdiLogout" :title="t('nav.signOut')" @click="signOut" />
      </template>

      <v-btn
        v-else
        class="ml-2"
        color="primary"
        to="/auth/sign-in"
        variant="flat"
      >{{ t('nav.signIn') }}</v-btn>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
  import { mdiHelpCircleOutline, mdiLogout } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
  import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
  import { APP_NAME } from '@/lib/ui'
  import { useAuthStore } from '@/stores/auth'

  const { t } = useI18n()
  const auth = useAuthStore()
  const router = useRouter()

  async function signOut () {
    await auth.signOut()
    await router.push('/')
  }
</script>
