<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn v-bind="props" :prepend-icon="mdiWeb" variant="text">{{ locale.toUpperCase() }}</v-btn>
    </template>

    <v-list density="compact">
      <v-list-item
        v-for="l in LOCALES"
        :key="l.code"
        :active="l.code === locale"
        :title="l.label"
        @click="setLocale(l.code)"
      />
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
  import { mdiWeb } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { LOCALES, setLocale } from '@/i18n'

  const { locale } = useI18n()
</script>
