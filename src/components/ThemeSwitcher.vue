<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :aria-label="t('theme.label')"
        :icon="icons[mode]"
        :title="t('theme.label')"
        variant="text"
      />
    </template>

    <v-list density="compact">
      <v-list-item
        v-for="m in THEME_MODES"
        :key="m"
        :active="m === mode"
        :prepend-icon="icons[m]"
        :title="t(`theme.${m}`)"
        @click="select(m)"
      />
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
  import type { ThemeMode } from '@/lib/theme'
  import { mdiThemeLightDark, mdiWeatherNight, mdiWeatherSunny } from '@mdi/js'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useTheme } from 'vuetify'
  import { savedThemeMode, saveThemeMode, THEME_MODES } from '@/lib/theme'

  const { t } = useI18n()
  const theme = useTheme()
  const mode = ref<ThemeMode>(savedThemeMode())

  const icons: Record<ThemeMode, string> = {
    system: mdiThemeLightDark,
    light: mdiWeatherSunny,
    dark: mdiWeatherNight,
  }

  async function select (m: ThemeMode) {
    mode.value = m
    saveThemeMode(m)
    // 'system' keeps following the OS setting live
    await theme.change(m)
  }
</script>
