import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

// Derives the service worker cache generation from the content hash of the
// emitted entry bundle. Every deploy therefore activates a new cache and the
// previous generation is purged, which is what prevents a stale index.html
// referencing a deleted hashed bundle after a redeploy.
function resolveBuildId(outDir: string): string {
  const assetsDir = path.join(outDir, 'assets');
  if (!fs.existsSync(assetsDir)) return Date.now().toString(36);

  const entry = fs
    .readdirSync(assetsDir)
    .filter((file) => /^index-.*\.js$/.test(file))
    .sort()
    .pop();

  if (!entry) return Date.now().toString(36);
  const match = entry.match(/^index-(.+)\.js$/);
  return match ? match[1].replace(/[^A-Za-z0-9]/g, '').slice(0, 16) : Date.now().toString(36);
}

export default defineConfig(() => {
  const rootDir = import.meta.dirname;
  const outDir = path.resolve(rootDir, 'dist-afrihost');

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        // Copies src/assets into dist-afrihost/src/assets so local image paths resolve cleanly in static builds.
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.join(outDir, 'src/assets');
          if (fs.existsSync(outDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      {
        // Stamps the emitted service worker with the build id and the list of
        // hashed bundles that must be precached for a first-load offline shell.
        name: 'stamp-service-worker-build-id',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const swPath = path.join(outDir, 'sw.js');
          if (!fs.existsSync(swPath)) {
            return;
          }

          const buildId = resolveBuildId(outDir);
          const assetsDir = path.join(outDir, 'assets');
          const precache = fs.existsSync(assetsDir)
            ? fs
                .readdirSync(assetsDir)
                .filter((file) => /\.(js|css)$/.test(file))
                .sort()
                .map((file) => `./assets/${file}`)
            : [];

          const source = fs.readFileSync(swPath, 'utf8');
          const stamped = source
            .split('__AUTOSPEC_BUILD_ID__')
            .join(buildId)
            .split('__AUTOSPEC_PRECACHE__')
            .join(JSON.stringify(precache, null, 2));

          fs.writeFileSync(swPath, stamped, 'utf8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    build: {
      outDir: 'dist-afrihost',
      emptyOutDir: true,
      // The single chunk is 35 percent catalog data and 35 percent react-dom,
      // both required for first paint, so the default 500 kB warning is noise.
      chunkSizeWarningLimit: 700,
    },
  };
});
