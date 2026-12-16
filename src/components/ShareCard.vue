<template>
  <v-card :title="t('share.title')" variant="outlined">
    <v-card-text class="d-flex flex-wrap ga-6 align-center">
      <QrcodeVue class="rounded bg-white pa-2" level="M" :size="148" :value="url" />

      <div class="flex-1-1" style="min-width: 240px">
        <p class="text-body-2 mb-3">{{ t('share.hint') }}</p>

        <v-text-field :model-value="url" readonly>
          <template #append-inner>
            <v-btn :icon="mdiContentCopy" size="small" variant="text" @click="copy" />
          </template>
        </v-text-field>

        <div class="d-flex flex-wrap ga-2">
          <v-btn :append-icon="mdiOpenInNew" :href="url" target="_blank" variant="tonal">{{ t('share.open') }}</v-btn>
          <v-btn :append-icon="mdiTelevisionPlay" :href="`${url}/screen`" target="_blank" variant="tonal">{{ t('share.screen') }}</v-btn>
        </div>
      </div>
    </v-card-text>
  </v-card>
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
