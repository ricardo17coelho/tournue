<template>
  <v-container class="py-16 text-center" max-width="560">
    <div class="text-display-large font-display font-weight-black t-gradient-text mb-2">404</div>
    <v-icon class="mb-4 text-medium-emphasis" :icon="mdiWhistle" size="48" />
    <h1 class="text-headline-small font-weight-bold mb-6">{{ t('notFound.text') }}</h1>

    <v-btn
      color="primary"
      :prepend-icon="mdiArrowLeft"
      rounded="lg"
      size="large"
      to="/"
      variant="flat"
    >{{ t('notFound.back') }}</v-btn>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiArrowLeft, mdiWhistle } from '@mdi/js'
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()
</script>
