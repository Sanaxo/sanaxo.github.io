/**
 * Zeigt die gebaute Seite (Hauptordner) lokal an – genau so, wie sie später
 * auf GitHub Pages aussieht.
 *
 *   npm run build && npm run preview
 */
import fs from 'node:fs';
import path from 'node:path';
import { preview } from 'vite';
import { ROOT, SRC, normalizeBase } from './vite-shared.js';
import { readContent } from './content-store.js';

const outDir = ROOT;
if (!fs.existsSync(path.join(outDir, '.site-files.json'))) {
  console.error('Noch nichts gebaut – bitte zuerst "npm run build" ausführen (oder im CMS speichern).');
  process.exit(1);
}

const base = normalizeBase(readContent().settings.site?.basePath);
const server = await preview({
  configFile: false,
  root: path.join(SRC, 'site'),
  base,
  build: { outDir },
  preview: { port: 4173, open: process.argv.includes('--no-open') ? false : base },
});
server.printUrls();
