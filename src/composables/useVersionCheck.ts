import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { ref, watch } from 'vue'

const CHECK_EVERY_MS = 5 * 60 * 1000

/**
 * Detects a newer deploy: fetches /version.json (never cached, see public/_headers)
 * and compares its build id with the one baked into this bundle.
 * Only active in production builds.
 */
export function useVersionCheck () {
  const updateAvailable = ref(false)

  async function check () {
    if (!import.meta.env.PROD || updateAvailable.value) {
      return
    }
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
      if (!res.ok) {
        return
      }
      const { build } = await res.json() as { build?: string }
      updateAvailable.value = Boolean(build) && build !== __APP_BUILD__
    } catch {
      // offline or blocked: try again next time
    }
  }

  useIntervalFn(check, CHECK_EVERY_MS)
  // Phones sleep a lot: check whenever the tab comes back to the foreground
  const visibility = useDocumentVisibility()
  watch(visibility, v => {
    if (v === 'visible') {
      void check()
    }
  })
  void check()

  return { updateAvailable, reload: () => location.reload() }
}
