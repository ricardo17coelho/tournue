import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Redirect to sign-in when there is no session. */
    requiresAuth?: boolean
    /** Only for visitors without a session (e.g. the landing page); signed-in users go to the dashboard. */
    guestOnly?: boolean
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
  if (!to.meta.requiresAuth && !to.meta.guestOnly) {
    return
  }
  const auth = useAuthStore()
  await auth.init()
  if (to.meta.requiresAuth && !auth.isSignedIn) {
    return { path: '/auth/sign-in', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isSignedIn) {
    return { path: '/dashboard', replace: true }
  }
})

export default router
