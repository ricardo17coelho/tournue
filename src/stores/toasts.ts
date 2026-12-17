import { defineStore } from 'pinia'
import { ref } from 'vue'
import i18n from '@/i18n'
import { isRegistrationError } from '@/lib/registration'

interface Toast {
  text: string
  color?: string
}

export const useToasts = defineStore('toasts', () => {
  const queue = ref<Toast[]>([])

  const success = (text: string) => queue.value.push({ text, color: 'success' })
  const error = (e: unknown) => {
    const message = e instanceof Error ? e.message : String(e)
    // Database registration errors arrive as stable keys, e.g. 'team_full'
    const text = isRegistrationError(message) ? i18n.global.t(`registration.errors.${message}`) : message
    queue.value.push({ text, color: 'error' })
  }

  /** Run an async action and report failures as a toast. */
  async function guard<T> (action: () => Promise<T>, done?: string): Promise<T | undefined> {
    try {
      const result = await action()
      if (done) {
        success(done)
      }
      return result
    } catch (error_) {
      error(error_)
    }
  }

  return { queue, success, error, guard }
})
