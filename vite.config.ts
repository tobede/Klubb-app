import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Percher serves the built app with `vite preview` behind its own domain.
  preview: { host: '0.0.0.0', port: 3000, strictPort: true, allowedHosts: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Klubbapp',
        short_name: 'Klubbapp',
        description: 'Pass, anmälningar och nyheter för klubben',
        lang: 'sv',
        start_url: '/',
        display: 'standalone',
        background_color: '#111015',
        theme_color: '#111015',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { navigateFallbackDenylist: [/^\/auth/] },
    }),
  ],
})
