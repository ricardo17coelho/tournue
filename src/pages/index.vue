<template>
  <div>
    <!-- Hero -->
    <v-container class="pt-10 pt-md-16 pb-8" max-width="1200">
      <v-row align="center">
        <v-col cols="12" md="6">
          <v-chip
            class="t-eyebrow font-weight-bold text-uppercase"
            color="live"
            rounded="pill"
            size="small"
            variant="tonal"
          ><span class="t-live-dot me-2" />{{ t('home.badge') }}</v-chip>

          <h1 class="text-display-medium text-md-display-large font-display font-weight-black mt-4 mb-5">
            {{ t('home.titleStart') }} <span class="t-gradient-text">{{ t('home.titleHighlight') }}</span>
          </h1>

          <p class="text-title-large font-weight-regular text-medium-emphasis mb-8">{{ t('home.subtitle') }}</p>

          <div class="d-flex flex-wrap ga-3">
            <v-btn
              class="elevation-8"
              color="primary"
              :prepend-icon="mdiTrophyOutline"
              rounded="lg"
              size="x-large"
              :to="auth.isSignedIn ? '/tournaments/new' : '/auth/sign-in?redirect=/tournaments/new'"
              variant="flat"
            >
              {{ t('home.cta') }}
            </v-btn>

            <v-btn
              v-if="auth.isSignedIn"
              rounded="lg"
              size="x-large"
              to="/dashboard"
              variant="tonal"
            >{{ t('nav.dashboard') }}</v-btn>

            <v-btn
              :append-icon="mdiArrowRight"
              rounded="lg"
              size="x-large"
              to="/help"
              variant="text"
            >{{ t('home.howItWorks') }}</v-btn>
          </div>
        </v-col>

        <v-col cols="12" md="6">
          <!-- Decorative preview of a live tournament page -->
          <v-sheet aria-hidden="true" class="position-relative pa-6 pb-10 mx-auto bg-transparent" max-width="520">
            <v-card border class="t-tilt-l overflow-hidden elevation-12">
              <div class="d-flex justify-space-between align-start px-5 py-4 text-white" :style="{ background: categoryGradient('ball') }">
                <div>
                  <div class="t-eyebrow text-label-small font-weight-bold text-uppercase opacity-80">{{ t('sports.football') }} · {{ t('stage.group', { name: 'A' }) }}</div>
                  <div class="text-headline-small font-display font-weight-black">Summer Cup</div>
                </div>

                <v-chip class="t-glass-btn font-weight-black" rounded="pill" size="x-small"><span class="t-live-dot me-1" />LIVE</v-chip>
              </div>

              <div class="pa-4 d-flex flex-column ga-2">
                <div v-for="(m, i) in demoMatches" :key="i" class="d-flex align-center ga-3 px-3 py-2 border rounded-lg font-weight-semibold text-body-medium">
                  <TeamAvatar :names="[m.home]" :size="26" />
                  <span class="text-truncate flex-grow-1">{{ m.home }}</span>

                  <v-chip
                    class="tabular font-weight-black flex-shrink-0"
                    :color="m.live ? 'live' : undefined"
                    label
                    size="small"
                    variant="tonal"
                  >{{ m.hs }} : {{ m.as }}</v-chip>

                  <span class="text-truncate flex-grow-1 text-end">{{ m.away }}</span>
                  <TeamAvatar :names="[m.away]" :size="26" />
                </div>
              </div>
            </v-card>

            <v-card border class="t-tilt-r position-absolute top-0 right-0 d-flex align-center px-4 py-3 elevation-8">
              <v-icon class="mr-2" color="secondary" :icon="mdiTrophy" />

              <div>
                <div class="text-body-small text-medium-emphasis">{{ t('bracket.final') }}</div>
                <div class="font-weight-bold">FC Limmat</div>
              </div>
            </v-card>

            <v-card border class="t-tilt-l position-absolute bottom-0 left-0 mb-2 d-flex align-center px-4 py-3 elevation-8">
              <v-icon class="mr-2" color="accent" :icon="mdiEyeOutline" />
              <span class="font-weight-bold tabular">{{ t('live.watching', { n: 128 }, 128) }}</span>
            </v-card>
          </v-sheet>
        </v-col>
      </v-row>
    </v-container>

    <!-- Sports marquee -->
    <section :aria-label="t('home.sportsTitle')" class="marquee my-8">
      <div class="t-marquee__track d-flex ga-3">
        <v-chip
          v-for="(s, i) in marqueeSports"
          :key="i"
          class="bg-surface font-weight-semibold"
          :prepend-icon="sportIcon(s.icon)"
          rounded="pill"
          size="large"
          variant="outlined"
        >{{ t(`sports.${s.key}`) }}</v-chip>
      </div>
    </section>

    <!-- Features -->
    <v-container class="py-10" max-width="1200">
      <div class="text-center mb-10">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('home.featuresEyebrow') }}</div>
        <h2 class="text-headline-large text-md-display-small font-display font-weight-bold mt-2">{{ t('home.featuresTitle') }}</h2>
      </div>

      <v-row>
        <v-col
          v-for="f in features"
          :key="f.key"
          cols="12"
          md="4"
          sm="6"
        >
          <div class="bg-surface border rounded-xl t-lift pa-6 h-100">
            <v-avatar
              class="mb-4"
              :color="f.color"
              rounded="lg"
              size="44"
              variant="tonal"
            ><v-icon :icon="f.icon" /></v-avatar>

            <div class="text-title-large font-weight-bold mb-1">{{ t(`home.features.${f.key}.title`) }}</div>
            <div class="text-body-large text-medium-emphasis">{{ t(`home.features.${f.key}.text`) }}</div>
          </div>
        </v-col>
      </v-row>
    </v-container>

    <!-- Steps -->
    <v-container class="py-10" max-width="1200">
      <div class="text-center mb-10">
        <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary">{{ t('home.howItWorks') }}</div>
        <h2 class="text-headline-large text-md-display-small font-display font-weight-bold mt-2">{{ t('home.stepsTitle') }}</h2>
      </div>

      <v-row>
        <v-col v-for="(s, i) in steps" :key="s" cols="12" md="4">
          <v-sheet class="pa-6 h-100 rounded-xl border border-dashed bg-transparent">
            <v-avatar class="mb-4 font-display font-weight-black text-title-large" color="primary" rounded="lg" size="44">{{ i + 1 }}</v-avatar>
            <div class="text-title-large font-weight-bold mb-1">{{ t(`home.steps.${s}.title`) }}</div>
            <div class="text-body-large text-medium-emphasis">{{ t(`home.steps.${s}.text`) }}</div>
          </v-sheet>
        </v-col>
      </v-row>
    </v-container>

    <!-- CTA band -->
    <v-container class="pb-16" max-width="1200">
      <div class="d-flex flex-wrap ga-6 align-center justify-space-between pa-6 pa-md-10 rounded-xl text-white elevation-6" :style="{ background: categoryGradient('ball') }">
        <div>
          <h2 class="text-headline-large font-display font-weight-bold mb-2">{{ t('home.ctaTitle') }}</h2>
          <p class="text-body-large mb-0 opacity-80">{{ t('home.ctaText') }}</p>
        </div>

        <v-btn
          color="white"
          rounded="lg"
          size="x-large"
          :to="auth.isSignedIn ? '/tournaments/new' : '/auth/sign-in?redirect=/tournaments/new'"
          variant="flat"
        >
          <span class="text-primary font-weight-bold">{{ t('home.cta') }}</span>
        </v-btn>
      </div>
    </v-container>
  </div>
</template>

<script setup lang="ts">
  import {
    mdiArrowRight,
    mdiBroadcast,
    mdiEyeOutline,
    mdiQrcode,
    mdiSitemap,
    mdiTelevisionPlay,
    mdiTrophy,
    mdiTrophyOutline,
    mdiWhistle,
  } from '@mdi/js'
  import { useI18n } from 'vue-i18n'
  import TeamAvatar from '@/components/TeamAvatar.vue'
  import { SPORTS } from '@/engine'
  import { categoryGradient, sportIcon } from '@/lib/ui'
  import { useAuthStore } from '@/stores/auth'

  const { t } = useI18n()
  const auth = useAuthStore()

  const features = [
    { key: 'realtime', icon: mdiBroadcast, color: '#E11D48' },
    { key: 'formats', icon: mdiSitemap, color: '#2563EB' },
    { key: 'sports', icon: mdiTrophy, color: '#D97706' },
    { key: 'share', icon: mdiQrcode, color: '#0A7B55' },
    { key: 'screen', icon: mdiTelevisionPlay, color: '#7C3AED' },
    { key: 'team', icon: mdiWhistle, color: '#0891B2' },
  ]

  const steps = ['create', 'play', 'share'] as const

  // Duplicated so the track can loop seamlessly.
  const marqueeSports = [...SPORTS, ...SPORTS]

  const demoMatches = [
    { home: 'FC Limmat', away: 'Seebuben', hs: 2, as: 1, live: true },
    { home: 'Rapid Oerlikon', away: 'Blue Stars', hs: 0, as: 0, live: true },
    { home: 'Altstetten', away: 'Wiedikon United', hs: 3, as: 2, live: false },
  ]
</script>

<style scoped>
  /* Playful tilt for the decorative preview cards */
  .t-tilt-l { transform: rotate(-1.5deg); }
  .t-tilt-r { transform: rotate(3deg); }

  /* Endless sports ticker, faded at the edges */
  .marquee { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
  .t-marquee__track { width: max-content; animation: marquee 50s linear infinite; }
  @keyframes marquee { to { transform: translateX(-50%); } }
</style>
