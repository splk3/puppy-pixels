import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';

function publicFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory()
        ? publicFiles(path)
        : entry.isFile()
          ? [path]
          : [];
    })
    .sort();
}

export function precacheBuildAssets(): Plugin {
  return {
    name: 'precache-build-assets',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const assets = Object.values(bundle)
          .filter(
            (entry) =>
              entry.type === 'chunk' || entry.fileName.endsWith('.css'),
          )
          .map((entry) => `./${entry.fileName}`)
          .sort();
        const marker = '/* BUILD_ASSETS */ []';
        const versionMarker = "/* BUILD_VERSION */ 'dev'";
        const worker = readFileSync('public/sw.js', 'utf8');
        const html = bundle['index.html'];
        if (!worker.includes(marker) || !worker.includes(versionMarker)) {
          throw new Error('Service worker build marker is missing');
        }
        if (!html || html.type !== 'asset')
          throw new Error('Built index.html is missing');
        const hash = createHash('sha256')
          .update(JSON.stringify(assets))
          .update(html.source);
        for (const path of publicFiles('public')) {
          hash.update(JSON.stringify(path)).update(readFileSync(path));
        }
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: worker
            .replace(marker, JSON.stringify(assets))
            .replace(versionMarker, JSON.stringify(hash.digest('hex'))),
        });
      },
    },
  };
}

export function devUnregisterServiceWorker(): Plugin {
  const devSwSource = `
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  const devCacheName =
    'puppy-pixels-' + encodeURIComponent(self.registration.scope) + '-dev';
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key === devCacheName)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.registration.unregister())
      .then(() => self.clients.claim()),
  );
});
`.trim();

  return {
    name: 'dev-unregister-sw',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? '';
        if (pathname.endsWith('/sw.js')) {
          res.setHeader(
            'Content-Type',
            'application/javascript; charset=utf-8',
          );
          res.setHeader('Cache-Control', 'no-store');
          res.end(devSwSource);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), devUnregisterServiceWorker(), precacheBuildAssets()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
});
