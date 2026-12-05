import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  const siteName = 'مطعم نموذجي | Demo Restaurant';
  const shortName = 'مطعم نموذجي';
  const siteDescription =
    'نموذج تجريبي لموقع مطعم تفاعلي لعرض القائمة وتخصيص الأصناف والطلب المباشر عبر واتساب.';

  return {
    plugins: [
      react(),
      tailwindcss(),
      (() => {
        let isHmrDisabled = false;
        return {
          name: 'pwa-dev-no-hmr-guard',
          apply: 'serve' as const,
          enforce: 'pre' as const,
          configResolved(config: { server: { hmr?: unknown } }) {
            isHmrDisabled = config.server.hmr === false;
          },
          resolveId(id: string) {
            if (isHmrDisabled && id === '/@vite-plugin-pwa/pwa-entry-point-loaded') {
              return '\0pwa-dev-no-hmr-guard';
            }
            return null;
          },
          load(id: string) {
            if (id === '\0pwa-dev-no-hmr-guard') {
              return `export default function registerDevSW() {}\n`;
            }
            return null;
          },
        };
      })(),
      VitePWA({
        registerType: 'autoUpdate',
        devOptions: {
          enabled: false,
        },
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'robots.txt',
          'sitemap.xml',
        ],
        manifest: {
          id: '/',
          name: siteName,
          short_name: shortName,
          description: siteDescription,
          theme_color: '#20201E',
          background_color: '#F6F0E5',
          display: 'standalone',
          dir: 'rtl',
          lang: 'ar',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,json}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
      {
        name: 'copy-static-menu-and-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          const srcMenu = path.resolve(import.meta.dirname, 'menu.json');
          const distMenu = path.resolve(distDir, 'menu.json');
          if (fs.existsSync(distDir) && fs.existsSync(srcMenu)) {
            fs.copyFileSync(srcMenu, distMenu);
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: false,
      watch: null,
    },
  };
});
