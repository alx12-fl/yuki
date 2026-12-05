import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/$/',
  plugins: [
    react(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        id: '/$/',
        name: 'Yuki Music',
        short_name: 'Yuki',
        description: 'A high-fidelity music player',
        start_url: '/$/',
        scope: '/$/',
        display: 'standalone',
        background_color: '#0c1019',
        theme_color: '#0c1019',
        icons: [
          { src: '/$/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/$/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/$/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        navigateFallback: '/$/index.html',
        navigateFallbackDenylist: [/^\/search(?:\/|$)/, /^\/stream(?:\/|$)/, /^\/track(?:\/|$)/, /^\/album(?:\/|$)/, /^\/artist(?:\/|$)/, /^\/lyrics(?:\/|$)/],
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}']
      }
    })
  ],
  server: { host: '0.0.0.0' },
  preview: { host: '0.0.0.0' }
});
