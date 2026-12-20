import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

// Versão do app (package.json): vai para o código e para versao.json, que o app consulta para se atualizar.
const VERSAO = JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).version;
const versaoJson = { name: 'versao-json', generateBundle() { this.emitFile({ type: 'asset', fileName: 'versao.json', source: JSON.stringify({ versao: VERSAO }) }) } };

export default defineConfig({
  base: './',
  define: { __VERSAO__: JSON.stringify(VERSAO) },
  plugins: [
    versaoJson,
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registro e atualização em src/atualizar.js
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Kostta RH',
        short_name: 'Kostta RH',
        description: 'Escalas 5x2, remanejamentos e cadastros do RH Mercado Kostta.',
        lang: 'pt-BR',
        start_url: './#painel',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#0b0b0b',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png}'],
        runtimeCaching: [{
          urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'fontes' }
        }]
      }
    })
  ]
});
