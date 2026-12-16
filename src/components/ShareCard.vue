<template>
  <div class="d-flex flex-wrap align-center ga-7 pa-7 bg-surface border rounded-xl">
    <div class="d-flex pa-3 bg-white rounded-xl elevation-4">
      <QrcodeVue level="M" :size="168" :value="url" />
    </div>

    <v-sheet class="flex-grow-1 bg-transparent" min-width="240">
      <div class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary mb-1">{{ t('manage.share') }}</div>
      <div class="text-headline-small font-weight-bold mb-2">{{ t('share.title') }}</div>
      <p class="text-body-medium text-medium-emphasis mb-4">{{ t('share.hint') }}</p>

      <v-text-field hide-details :model-value="url" readonly>
        <template #append-inner>
          <v-btn
            color="primary"
            :prepend-icon="mdiContentCopy"
            size="small"
            variant="tonal"
            @click="copy"
          >{{ t('share.copy') }}</v-btn>
        </template>
      </v-text-field>

      <div class="d-flex flex-wrap ga-2 mt-4">
        <v-btn
          :append-icon="mdiOpenInNew"
          color="primary"
          :href="url"
          target="_blank"
          variant="flat"
        >{{ t('share.open') }}</v-btn>

        <v-btn :append-icon="mdiTelevisionPlay" :href="`${url}/screen`" target="_blank" variant="tonal">{{ t('share.screen') }}</v-btn>
      </div>
    </v-sheet>
  </div>
</template>

<script setup lang="ts">
  import { mdiContentCopy, mdiOpenInNew, mdiTelevisionPlay } from '@mdi/js'
  import QrcodeVue from 'qrcode.vue'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { publicUrl } from '@/lib/ui'
  import { useToasts } from '@/stores/toasts'

  const props = defineProps<{ slug: string }>()
  const { t } = useI18n()
  const toasts = useToasts()
  const url = computed(() => publicUrl(props.slug))

  async function copy () {
    await navigator.clipboard.writeText(url.value)
    toasts.success(t('share.copied'))
  }
</script>
