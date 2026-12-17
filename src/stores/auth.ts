import type { Session, User } from '@supabase/supabase-js'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { accountAvatar } from '@/lib/avatars'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<Session | null>(null)
  const ready = ref(false)
  const user = computed<User | null>(() => session.value?.user ?? null)
  const isSignedIn = computed(() => user.value !== null)
  /** Name shown for the signed-in user: profile name, else the start of the email */
  const displayName = computed<string>(() => {
    const meta = user.value?.user_metadata ?? {}
    return meta.display_name || meta.full_name || meta.name || user.value?.email?.split('@', 1)[0] || ''
  })
  const avatarUrl = computed(() => accountAvatar(user.value?.user_metadata))

  let readyPromise: Promise<void> | null = null

  /** Resolves once the initial session is known. Safe to call repeatedly. */
  function init () {
    readyPromise ??= new Promise(resolve => {
      supabase.auth.onAuthStateChange((_event, s) => {
        session.value = s
        if (!ready.value) {
          ready.value = true
          resolve()
        }
      })
    })
    return readyPromise
  }

  const redirectTo = () => `${location.origin}/auth/callback`

  async function signInWithMagicLink (email: string) {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } })
    if (error) {
      throw error
    }
  }

  async function signInWithPassword (email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      throw error
    }
  }

  async function signUp (email: string, password: string, displayName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo(), data: { display_name: displayName } },
    })
    if (error) {
      throw error
    }
    return { needsConfirmation: !data.session }
  }

  async function signOut () {
    await supabase.auth.signOut()
  }

  return { session, user, ready, isSignedIn, displayName, avatarUrl, init, signInWithMagicLink, signInWithPassword, signUp, signOut }
})
