/**
 * Lesen & Schreiben der Inhalte in content/ (läuft nur in Node).
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ASSETS_DIR } from './vite-shared.js';

export const CONTENT_DIR = path.join(ROOT, 'content');
export const PAGES_DIR = path.join(CONTENT_DIR, 'pages');
export const SETTINGS_FILE = path.join(CONTENT_DIR, 'settings.json');
export const MEDIA_DIR = ASSETS_DIR;

/**
 * Seiten werden direkt im Hauptordner gebaut (sketches/index.html …). Diese Namen
 * sind Ordner des Projekts bzw. vom Build belegt und dürfen keine Seite sein.
 */
export const RESERVED_HANDLES = ['src', 'assets', 'content', 'scripts', 'legacy', 'node_modules', 'graphify-out', 'build', 'docs', 'cache'];

export const isValidHandle = (handle) => /^[a-z0-9][a-z0-9-]*$/.test(handle) && !RESERVED_HANDLES.includes(handle);

export function readContent() {
  const settings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  const pages = {};
  for (const file of fs.readdirSync(PAGES_DIR)) {
    if (!file.endsWith('.json')) continue;
    pages[file.replace(/\.json$/, '')] = JSON.parse(fs.readFileSync(path.join(PAGES_DIR, file), 'utf8'));
  }
  return { settings, pages };
}

const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');

/** Speichert alles. Seiten-Dateien, die es im neuen Stand nicht mehr gibt, werden gelöscht. */
export function writeContent({ settings, pages }) {
  for (const handle of Object.keys(pages)) {
    if (!isValidHandle(handle)) {
      throw new Error(`Ungültige Seiten-Adresse „${handle}“ (erlaubt: a–z, 0–9, -; nicht: ${RESERVED_HANDLES.join(', ')})`);
    }
  }
  if (!pages.index) throw new Error('Die Startseite (index) darf nicht fehlen.');

  writeJson(SETTINGS_FILE, settings);
  for (const [handle, page] of Object.entries(pages)) {
    writeJson(path.join(PAGES_DIR, `${handle}.json`), page);
  }
  for (const file of fs.readdirSync(PAGES_DIR)) {
    const handle = file.replace(/\.json$/, '');
    if (file.endsWith('.json') && !pages[handle]) fs.unlinkSync(path.join(PAGES_DIR, file));
  }
}

const MEDIA_TYPES = {
  image: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif'],
  video: ['.mp4', '.webm', '.mov'],
  font: ['.ttf', '.otf', '.woff', '.woff2'],
};

export function mediaKind(file) {
  const ext = path.extname(file).toLowerCase();
  return Object.keys(MEDIA_TYPES).find((k) => MEDIA_TYPES[k].includes(ext)) || 'file';
}

export function listMedia(dir = MEDIA_DIR) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMedia(full));
    else {
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      out.push({
        path: '/' + rel,
        name: entry.name,
        folder: path.dirname(rel).replace(/^assets\/?/, ''),
        size: fs.statSync(full).size,
        kind: mediaKind(entry.name),
      });
    }
  }
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

/** Sicheren Pfad innerhalb von assets/ bauen (kein ../ möglich). */
export function safeMediaPath(relative) {
  const clean = String(relative)
    .replace(/\\/g, '/')
    .replace(/^\/?assets\//, '')
    .split('/')
    .filter((part) => part && part !== '.' && part !== '..')
    .map((part) => part.replace(/[^a-zA-Z0-9._-]+/g, '-'))
    .join('/');
  if (!clean) throw new Error('Ungültiger Dateiname');
  const full = path.join(MEDIA_DIR, clean);
  if (!full.startsWith(MEDIA_DIR)) throw new Error('Pfad außerhalb von assets/');
  return full;
}
