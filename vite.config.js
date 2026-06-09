import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['fuoyelogo.png'],
      manifest: {
        name: 'GradeTrack FUOYE',
        short_name: 'GradeTrack',
        description: 'FUOYE Academic Performance Tracker',
        theme_color: '#006400',
        background_color: '#0a0a0a',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'fuoyelogo.png', sizes: '192x192', type: 'image/png' },
          { src: 'fuoyelogo.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        navigateFallback: null,
      },
    }),
  ],
})