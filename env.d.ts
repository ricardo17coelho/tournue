/// <reference types="vite/client" />
/// <reference types="vue-router/auto-routes" />

/** Build id, injected by vite.config.ts; matches dist/version.json of the same build. */
declare const __APP_BUILD__: string

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  /** Publishable (anon) key. Never put the service-role / secret key in a VITE_ variable. */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
