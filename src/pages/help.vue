<template>
  <v-container max-width="1200">
    <header class="mb-6">
      <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary mb-1">Tournue</div>
      <h1 class="text-display-small font-display font-weight-bold mb-2">{{ help.title }}</h1>
      <p class="text-title-large text-medium-emphasis font-weight-regular">{{ help.intro }}</p>
    </header>

    <v-text-field
      v-model="query"
      class="mb-8 help-search"
      clearable
      flat
      hide-details
      :label="help.searchLabel"
      :prepend-inner-icon="mdiMagnify"
      rounded="lg"
      variant="solo-filled"
    />

    <v-row>
      <!-- Table of contents -->
      <v-col v-if="!query" cols="12" md="3">
        <v-expansion-panels v-if="!mdAndUp" class="mb-2" variant="accordion">
          <v-expansion-panel :title="help.contents">
            <v-expansion-panel-text>
              <HelpToc :chapters="help.chapters" :icons="icons" />
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <div v-else class="help-toc position-sticky overflow-y-auto">
          <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-medium-emphasis mb-3">{{ help.contents }}</div>
          <HelpToc :chapters="help.chapters" :icons="icons" />
        </div>
      </v-col>

      <!-- Content -->
      <v-col cols="12" :md="query ? 12 : 9">
        <p v-if="visibleChapters.length === 0" class="text-medium-emphasis">{{ help.noResults }}</p>

        <section v-for="chapter in visibleChapters" :key="chapter.id" class="mb-10">
          <h2 :id="`help-${chapter.id}`" class="help-anchor text-headline-large font-display font-weight-bold d-flex align-center ga-3 mb-5">
            <v-avatar color="primary" rounded="lg" size="44" variant="tonal"><v-icon :icon="icons[chapter.icon] ?? mdiHelpCircleOutline" /></v-avatar>
            {{ chapter.title }}
          </h2>

          <article v-for="section in chapter.sections" :key="section.id" class="mb-8">
            <h3 :id="section.id" class="help-anchor text-title-large font-weight-bold mb-3 d-flex align-center">
              {{ section.title }}
              <v-btn
                class="ml-1 help-link"
                density="comfortable"
                :icon="mdiLinkVariant"
                size="x-small"
                :title="section.title"
                :to="{ hash: `#${section.id}` }"
                variant="text"
              />
            </h3>

            <HelpBlockView v-for="(block, i) in section.blocks" :key="i" :block="block" :labels="help.labels" />
          </article>
        </section>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import {
    mdiAccountGroupOutline,
    mdiBroadcast,
    mdiClipboardTextOutline,
    mdiHelpCircleOutline,
    mdiLinkVariant,
    mdiMagnify,
    mdiRocketLaunchOutline,
    mdiSitemap,
    mdiTrophyOutline,
  } from '@mdi/js'
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useDisplay } from 'vuetify'
  import HelpBlockView from '@/components/help/HelpBlockView.vue'
  import HelpToc from '@/components/help/HelpToc.vue'
  import { helpFor, normalize, sectionText } from '@/help'

  const { locale } = useI18n()
  const { mdAndUp } = useDisplay()
  const help = computed(() => helpFor(locale.value))
  const query = ref<string | null>('')

  const icons: Record<string, string> = {
    rocket: mdiRocketLaunchOutline,
    clipboard: mdiClipboardTextOutline,
    account: mdiAccountGroupOutline,
    sitemap: mdiSitemap,
    trophy: mdiTrophyOutline,
    broadcast: mdiBroadcast,
    help: mdiHelpCircleOutline,
  }

  /** Search: every word must appear in the section (accents ignored). */
  const visibleChapters = computed(() => {
    const words = normalize(query.value ?? '').split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      return help.value.chapters
    }
    return help.value.chapters
      .map(c => ({
        ...c,
        sections: c.sections.filter(s => {
          const text = normalize(`${c.title} ${sectionText(s)}`)
          return words.every(w => text.includes(w))
        }),
      }))
      .filter(c => c.sections.length > 0)
  })

  watch(help, h => {
    document.title = `${h.title} · Tournue`
  }, { immediate: true })
</script>

<style scoped>
  .help-toc { top: 80px; max-height: calc(100vh - 100px); }
  .help-anchor { scroll-margin-top: 80px; }
  .help-link { opacity: 0; transition: opacity 0.15s; }
  .help-anchor:hover .help-link, .help-link:focus-visible { opacity: 1; }
  :deep(.ui-label) { font-style: normal; font-weight: 500; color: rgb(var(--v-theme-primary)); }
</style>
