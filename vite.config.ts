import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export function precacheBuildAssets(): Plugin {
  return {
    name: 'precache-build-assets',
    apply: 'build',
    generateBundle(_options, bundle) {
      const assets = Object.values(bundle)
        .filter((entry) => entry.type === 'chunk' || entry.fileName.endsWith('.css'))
        .map((entry) => `./${entry.fileName}`)
        .sort();
      const marker = '/* BUILD_ASSETS */ []';
      const worker = readFileSync('public/sw.js', 'utf8');
      if (!worker.includes(marker)) {
        throw new Error('Service worker build assets marker is missing');
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: worker.replace(marker, JSON.stringify(assets)),
      });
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
