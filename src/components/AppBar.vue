<template>
  <v-app-bar class="t-appbar border-b" density="comfortable" flat>
    <router-link aria-label="Tournue" class="ml-4 text-high-emphasis text-decoration-none d-flex" to="/">
      <AppLogo :size="30" />
    </router-link>

    <v-spacer />

    <template v-if="mdAndUp">
      <v-btn :prepend-icon="mdiHelpCircleOutline" to="/help" variant="text">{{ t('nav.help') }}</v-btn>
      <ThemeSwitcher />
      <LanguageSwitcher />

      <template v-if="auth.isSignedIn">
        <v-btn class="ml-2" :prepend-icon="mdiTrophyOutline" to="/dashboard" variant="tonal">{{ t('nav.dashboard') }}</v-btn>
        <v-btn class="mr-2" :icon="mdiLogout" :title="t('nav.signOut')" @click="signOut" />
      </template>

      <v-btn
        v-else
        class="mx-3"
        color="primary"
        to="/auth/sign-in"
        variant="flat"
      >{{ t('nav.signIn') }}</v-btn>
    </template>

    <template v-else>
      <v-btn
        v-if="!auth.isSignedIn"
        class="mr-1"
        color="primary"
        size="small"
        to="/auth/sign-in"
        variant="flat"
      >{{ t('nav.signIn') }}</v-btn>

      <v-menu>
        <template #activator="{ props }">
          <v-btn v-bind="props" :aria-label="t('nav.menu')" class="mr-1" :icon="mdiMenu" />
        </template>

        <v-list density="comfortable" min-width="240" nav>
          <v-list-item v-if="auth.isSignedIn" :prepend-icon="mdiTrophyOutline" :title="t('nav.dashboard')" to="/dashboard" />
          <v-list-item :prepend-icon="mdiHelpCircleOutline" :title="t('nav.help')" to="/help" />
          <v-divider class="my-1" />
          <v-list-subheader>{{ t('theme.label') }}</v-list-subheader>

          <v-list-item
            v-for="m in THEME_MODES"
            :key="m"
            :active="m === themeMode"
            :title="t(`theme.${m}`)"
            @click="setTheme(m)"
          />

          <v-list-subheader>{{ t('nav.language') }}</v-list-subheader>

          <v-list-item
            v-for="l in LOCALES"
            :key="l.code"
            :active="l.code === locale"
            :title="l.label"
            @click="setLocale(l.code)"
          />

          <template v-if="auth.isSignedIn">
            <v-divider class="my-1" />
            <v-list-item :prepend-icon="mdiLogout" :title="t('nav.signOut')" @click="signOut" />
          </template>
        </v-list>
      </v-menu>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
  import type { ThemeMode } from '@/lib/theme'
  import { mdiHelpCircleOutline, mdiLogout, mdiMenu, mdiTrophyOutline } from '@mdi/js'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { useDisplay, useTheme } from 'vuetify'
  import AppLogo from '@/components/AppLogo.vue'
  import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
  import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
  import { LOCALES, setLocale } from '@/i18n'
  import { savedThemeMode, saveThemeMode, THEME_MODES } from '@/lib/theme'
  import { useAuthStore } from '@/stores/auth'

  const { t, locale } = useI18n()
  const { mdAndUp } = useDisplay()
  const theme = useTheme()
  const auth = useAuthStore()
  const router = useRouter()
  const themeMode = ref<ThemeMode>(savedThemeMode())

  async function setTheme (m: ThemeMode) {
    themeMode.value = m
    saveThemeMode(m)
    await theme.change(m)
  }

  async function signOut () {
    await auth.signOut()
    await router.push('/')
  }
</script>

<style scoped>
  /* Frosted glass: no utility for backdrop blur */
  .t-appbar { background: rgba(var(--v-theme-background), 0.72) !important; backdrop-filter: saturate(180%) blur(14px); }
</style>
