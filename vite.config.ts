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

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), precacheBuildAssets()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
});
