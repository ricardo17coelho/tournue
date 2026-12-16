import { fileURLToPath, URL } from 'node:url'
import Vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import VueRouter from 'vue-router/vite'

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
  ],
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
