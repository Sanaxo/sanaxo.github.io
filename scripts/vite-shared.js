/**
 * Gemeinsame Vite-Einstellungen für CMS (Dev-Server) und den Seiten-Build.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SRC = path.join(ROOT, 'src');
export const THEME_DIR = path.join(SRC, 'theme');
export const THEME_STYLES = path.join(THEME_DIR, 'styles');
export const ASSETS_DIR = path.join(ROOT, 'assets'); // Bilder, Schriften, Videos (nur EINMAL vorhanden)
// Die fertige Seite wird direkt in den Hauptordner gebaut (GitHub Pages: main, / (root)).
// Welche Dateien dazugehören, steht in .site-files.json (siehe scripts/build-site.js).

export function sharedConfig() {
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@theme': THEME_DIR,
        '@snippets': path.join(THEME_DIR, 'snippets'),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          includePaths: [THEME_STYLES],
          // Jede .scss-Datei unter src/theme/ bekommt automatisch die Mixins
          // (mobile, desktop, glass, clickable, …) – kein @import nötig.
          additionalData(source, filename) {
            const file = filename.replace(/\\/g, '/');
            if (!file.includes('/src/theme/') || file.endsWith('/_mixins.scss')) return source;
            return `@use "mixins" as *;\n${source}`;
          },
        },
      },
    },
  };
}

/** basePath aus den Einstellungen normalisieren: "repo" → "/repo/" */
export function normalizeBase(value) {
  let base = (value || '/').trim();
  if (!base.startsWith('/')) base = '/' + base;
  if (!base.endsWith('/')) base += '/';
  return base;
}
