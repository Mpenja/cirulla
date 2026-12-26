import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
// where the app is served from: '/cirulla/' on GitHub Pages, '/' locally
const base = (process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');
export default defineConfig({
  base,
  define: { __BUILT__: JSON.stringify(process.env.BUILT ?? new Date().toISOString()) },
  build: { target: 'es2020' },
  server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1', port: 4173 },
  plugins: [VitePWA({
    registerType: 'autoUpdate', injectRegister: null,
    manifest: {
      name: 'Cirulla', short_name: 'Cirulla', description: 'The Genoese card game, against the computer, offline.',
      start_url: base, scope: base, display: 'standalone', orientation: 'portrait', background_color: '#17463a', theme_color: '#17463a',
      icons: [{ src: `${base}icons/lanterna-192.png`, sizes: '192x192', type: 'image/png' }, { src: `${base}icons/lanterna-512.png`, sizes: '512x512', type: 'image/png' }, { src: `${base}icons/lanterna-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2,webmanifest,wav}'], navigateFallback: `${base}index.html` },
  })],
});
