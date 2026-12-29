import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const buildPwa = (isLocalApp: boolean) => VitePWA({
  // La versión de escritorio ya vive en la PC: guardar otra copia solo mostraría pantallas viejas.
  disable: isLocalApp,
  // Se pregunta antes de actualizar: recargar solo podría borrar un gasto a medio cargar.
  registerType: 'prompt',
  includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
  manifest: {
    name: 'Nuestra plata',
    short_name: 'Nuestra plata',
    description: 'Ingresos, gastos, cuotas y metas de los dos.',
    lang: 'es-AR',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5F0',
    theme_color: '#1F6B54',
    icons: [
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Nuevo movimiento', url: '/movimientos/nuevo' }],
  },
  workbox: {
    navigateFallback: '/index.html',
    // ExcelJS pesa mucho y se usa solo en la PC: se baja recién al exportar.
    globIgnores: ['**/exceljs*'],
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), buildPwa(mode === 'desktop')],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173 },
  build: { outDir: mode === 'desktop' ? 'dist-desktop' : 'dist' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/testSetup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'eslint-rules/*.test.js'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
}))
