<template>
  <v-container class="py-12" max-width="1100">
    <v-row align="center">
      <v-col cols="12" md="7">
        <v-chip class="mb-4" color="live" :prepend-icon="mdiBroadcast" variant="flat">{{ t('home.badge') }}</v-chip>
        <h1 class="text-h3 text-md-h2 font-weight-black mb-4">{{ t('home.title') }}</h1>
        <p class="text-h6 text-medium-emphasis mb-8">{{ t('home.subtitle') }}</p>

        <div class="d-flex flex-wrap ga-3">
          <v-btn color="primary" size="x-large" :to="auth.isSignedIn ? '/tournaments/new' : '/auth/sign-in?redirect=/tournaments/new'" variant="flat">
            {{ t('home.cta') }}
          </v-btn>

          <v-btn v-if="auth.isSignedIn" size="x-large" to="/dashboard" variant="tonal">{{ t('nav.dashboard') }}</v-btn>
          <v-btn size="x-large" to="/help" variant="text">{{ t('home.howItWorks') }}</v-btn>
        </div>
      </v-col>

      <v-col cols="12" md="5">
        <div class="d-flex flex-wrap ga-2 justify-center">
          <v-chip
            v-for="s in SPORTS"
            :key="s.key"
            :prepend-icon="sportIcon(s.icon)"
            size="large"
            variant="outlined"
          >
            {{ t(`sports.${s.key}`) }}
          </v-chip>
        </div>
      </v-col>
    </v-row>

    <v-row class="mt-12">
      <v-col
        v-for="f in features"
        :key="f.key"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card class="h-100" variant="tonal">
          <v-card-item :prepend-icon="f.icon" :title="t(`home.features.${f.key}.title`)" />
          <v-card-text>{{ t(`home.features.${f.key}.text`) }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import { mdiAccountGroup, mdiBroadcast, mdiQrcode, mdiSitemap, mdiTelevisionPlay, mdiTrophy } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import { SPORTS } from '@/engine'
  import { sportIcon } from '@/lib/ui'
  import { useAuthStore } from '@/stores/auth'

  const { t } = useI18n()
  const auth = useAuthStore()

  const features = [
    { key: 'realtime', icon: mdiBroadcast },
    { key: 'formats', icon: mdiSitemap },
    { key: 'sports', icon: mdiTrophy },
    { key: 'share', icon: mdiQrcode },
    { key: 'screen', icon: mdiTelevisionPlay },
    { key: 'team', icon: mdiAccountGroup },
  ]
</script>
