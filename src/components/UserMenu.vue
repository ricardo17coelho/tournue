<template>
  <v-menu location="bottom end" offset="8">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :aria-label="t('nav.account')"
        class="mr-2"
        icon
        variant="text"
      >
        <v-avatar :color="avatarUrl ? undefined : `hsl(${nameHue(name)} 55% 42%)`" :image="avatarUrl" size="34">
          <span v-if="!avatarUrl" class="text-label-large font-weight-bold text-white">{{ initials(name) }}</span>
        </v-avatar>
      </v-btn>
    </template>

    <v-list density="comfortable" min-width="260" nav>
      <v-list-item class="mb-1" lines="two" :subtitle="email" :title="name">
        <template #prepend>
          <v-avatar :color="avatarUrl ? undefined : `hsl(${nameHue(name)} 55% 42%)`" :image="avatarUrl" size="40">
            <span v-if="!avatarUrl" class="text-label-large font-weight-bold text-white">{{ initials(name) }}</span>
          </v-avatar>
        </template>
      </v-list-item>

      <v-divider class="mb-1" />

      <v-list-item :prepend-icon="mdiAccountEditOutline" :title="t('nav.profile')" to="/profile" />

      <v-menu location="start top" offset="4" open-on-hover submenu>
        <template #activator="{ props: sub }">
          <v-list-item
            v-bind="sub"
            :append-icon="mdiChevronRight"
            :prepend-icon="THEME_ICONS[themeMode]"
            :subtitle="t(`theme.${themeMode}`)"
            :title="t('theme.label')"
          />
        </template>

        <v-list density="compact" nav>
          <v-list-item
            v-for="m in THEME_MODES"
            :key="m"
            :active="m === themeMode"
            :prepend-icon="THEME_ICONS[m]"
            :title="t(`theme.${m}`)"
            @click="setTheme(m)"
          />
        </v-list>
      </v-menu>

      <v-menu location="start top" offset="4" open-on-hover submenu>
        <template #activator="{ props: sub }">
          <v-list-item
            v-bind="sub"
            :append-icon="mdiChevronRight"
            :prepend-icon="mdiWeb"
            :subtitle="currentLanguage"
            :title="t('nav.language')"
          />
        </template>

        <v-list density="compact" nav>
          <v-list-item
            v-for="l in LOCALES"
            :key="l.code"
            :active="l.code === locale"
            :title="l.label"
            @click="setLocale(l.code)"
          />
        </v-list>
      </v-menu>

      <v-divider class="my-1" />

      <v-list-item base-color="error" :prepend-icon="mdiLogout" :title="t('nav.signOut')" @click="signOut" />
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
  import type { ThemeMode } from '@/lib/theme'
  import { mdiAccountEditOutline, mdiChevronRight, mdiLogout, mdiThemeLightDark, mdiWeatherNight, mdiWeatherSunny, mdiWeb } from '@mdi/js'
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { useTheme } from 'vuetify'
  import { LOCALES, setLocale } from '@/i18n'
  import { savedThemeMode, saveThemeMode, THEME_MODES } from '@/lib/theme'
  import { initials, nameHue } from '@/lib/ui'
  import { useAuthStore } from '@/stores/auth'

  const THEME_ICONS: Record<ThemeMode, string> = {
    system: mdiThemeLightDark,
    light: mdiWeatherSunny,
    dark: mdiWeatherNight,
  }

  const { t, locale } = useI18n()
  const theme = useTheme()
  const auth = useAuthStore()
  const router = useRouter()
  const themeMode = ref<ThemeMode>(savedThemeMode())

  const meta = computed(() => auth.user?.user_metadata ?? {})
  const email = computed(() => auth.user?.email ?? '')
  const name = computed<string>(() => meta.value.display_name || meta.value.full_name || meta.value.name || email.value.split('@', 1)[0] || '?')
  const avatarUrl = computed<string | undefined>(() => meta.value.avatar_url || meta.value.picture || undefined)

  const currentLanguage = computed(() => LOCALES.find(l => l.code === locale.value)?.label ?? '')

  async function setTheme (m: ThemeMode) {
    themeMode.value = m
    saveThemeMode(m)
    // 'system' keeps following the OS setting live
    await theme.change(m)
  }

  async function signOut () {
    await auth.signOut()
    await router.push('/')
  }
</script>
