/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

/**
 * `vite build` makes the installable app in dist/.
 * `vite build --mode single` packs everything into one HTML file in dist-single/,
 * which can be opened straight from a folder or sent to someone. It has no
 * service worker, so it cannot be installed.
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    // Relative paths, so the app works from any folder (such as username.github.io/little-stars/).
    base: './',
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    // The recordings. The tests look at how long they are.
    assetsInclude: ['**/*.bin'],
    // And at the styles, which vitest would otherwise leave empty.
    test: { css: true },
    // Keep each picture as its own small file rather than swelling the script.
    build: single ? { outDir: 'dist-single' } : { assetsInlineLimit: 0 },
    plugins: [
      react(),
      single && viteSingleFile({ removeViteModuleLoader: true }),
      VitePWA({
        disable: single,
        // The page does that itself: see src/lib/update.ts.
        injectRegister: false,
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'Little Stars',
          short_name: 'Little Stars',
          description:
            'Learning games for young children getting ready for school: letters, numbers, shapes, patterns and writing.',
          lang: 'en',
          start_url: './',
          scope: './',
          display: 'fullscreen',
          display_override: ['fullscreen', 'standalone'],
          orientation: 'any',
          background_color: '#fff6e5',
          theme_color: '#fff6e5',
          categories: ['education', 'kids', 'games'],
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        injectManifest: {
          // Store everything on the device at install, so every game works with no connection.
          globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,bin,txt}'],
          // All the games are one script, which has grown over the usual limit of 2 MB.
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        },
      }),
    ],
  }
})
