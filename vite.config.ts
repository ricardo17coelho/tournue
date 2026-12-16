import { fileURLToPath, URL } from 'node:url'
import Vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import VueRouter from 'vue-router/vite'

/**
 * Unique id per build: Netlify's commit (COMMIT_REF) when available, plus the build time.
 * Baked into the bundle as __APP_BUILD__ and written to dist/version.json; the running app
 * compares the two to detect a new deploy (see src/composables/useVersionCheck.ts).
 */
const BUILD_ID = [process.env.COMMIT_REF?.slice(0, 7), new Date().toISOString()].filter(Boolean).join('@')

function versionJson (): Plugin {
  return {
    name: 'tournue:version-json',
    apply: 'build',
    generateBundle () {
      // Rollup's plugin API passes its context as `this`
      // eslint-disable-next-line unicorn/no-this-outside-of-class
      this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify({ build: BUILD_ID })}\n` })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Must come before Vue(): generates typed routes from ./src/pages
    VueRouter({
      dts: 'src/typed-router.d.ts',
      caseSensitive: true,
    }),
    Vue({
      template: { transformAssetUrls },
    }),
    Vuetify({ autoImport: true }),
    versionJson(),
  ],
  define: {
    __APP_BUILD__: JSON.stringify(BUILD_ID),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  optimizeDeps: {
    include: [
      'vuetify/components/VOverlay',
      'vuetify/components/VNavigationDrawer',
    ],
  },
})
