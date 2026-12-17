<template>
  <div class="d-flex flex-wrap align-center ga-6">
    <div class="d-flex pa-3 bg-white rounded-xl elevation-4">
      <QrcodeVue level="M" :size="size" :value="url" />
    </div>

    <v-sheet class="flex-grow-1 bg-transparent" min-width="220">
      <div v-if="eyebrow" class="t-eyebrow text-label-small font-weight-bold text-uppercase text-primary mb-1">{{ eyebrow }}</div>
      <div v-if="title" class="text-title-large font-weight-bold mb-1">{{ title }}</div>
      <p v-if="hint" class="text-body-medium text-medium-emphasis mb-4">{{ hint }}</p>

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

      <div v-if="$slots.default" class="d-flex flex-wrap ga-2 mt-4"><slot /></div>
    </v-sheet>
  </div>
</template>

<script setup lang="ts">
  import { mdiContentCopy } from '@mdi/js'
  import QrcodeVue from 'qrcode.vue'
  import { useI18n } from 'vue-i18n'
  import { useToasts } from '@/stores/toasts'

  const props = withDefaults(defineProps<{
    url: string
    title?: string
    hint?: string
    eyebrow?: string
    size?: number
  }>(), { size: 148 })

  const { t } = useI18n()
  const toasts = useToasts()

  async function copy () {
    await navigator.clipboard.writeText(props.url)
    toasts.success(t('registration.linkCopied'))
  }
</script>
