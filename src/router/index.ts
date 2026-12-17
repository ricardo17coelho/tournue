import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Redirect to sign-in when there is no session. */
    requiresAuth?: boolean
    /** Full-screen page without the app bar (presentation mode). */
    bare?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior (to, _from, saved) {
    if (saved) {
      return saved
    }
    if (to.hash) {
      // keep the target below the app bar (the router ignores CSS scroll-margin)
      return { el: decodeURIComponent(to.hash), top: 80, behavior: 'smooth' }
    }
    return { top: 0 }
  },
})

router.beforeEach(async to => {
  if (!to.meta.requiresAuth) {
    return
  }
  const auth = useAuthStore()
  await auth.init()
  if (!auth.isSignedIn) {
    return { path: '/auth/sign-in', query: { redirect: to.fullPath } }
  }
})

export default router
