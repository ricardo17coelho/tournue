<template>
  <v-row dense>
    <v-col cols="12" sm="6">
      <v-text-field v-model="gamertag" :label="t('join.gamertag')" :prepend-inner-icon="mdiGamepadVariantOutline" />
    </v-col>

    <v-col cols="12" sm="6">
      <v-select v-model="platform" clearable :items="PLATFORMS" :label="t('join.platform')" />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import { mdiGamepadVariantOutline } from '@mdi/js'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'

  const gamertag = defineModel<string>('gamertag', { default: '' })
  const platform = defineModel<string | null>('platform', { default: null })
  const { t } = useI18n()

  // Product names stay as they are; only "mobile" is a word
  const PLATFORMS = computed(() => [
    ...['PlayStation', 'Xbox', 'PC', 'Nintendo Switch'].map(p => ({ value: p, title: p })),
    { value: 'Mobile', title: t('join.mobile') },
  ])
</script>
