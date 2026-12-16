import { defineStore } from 'pinia'
import { ref } from 'vue'

interface Toast {
  text: string
  color?: string
}

export const useToasts = defineStore('toasts', () => {
  const queue = ref<Toast[]>([])

  const success = (text: string) => queue.value.push({ text, color: 'success' })
  const error = (e: unknown) => queue.value.push({
    text: e instanceof Error ? e.message : String(e),
    color: 'error',
  })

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
