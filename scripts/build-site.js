/**
 * Baut die statische Portfolio-Seite DIREKT IN DEN HAUPTORDNER des Repos
 * (GitHub Pages: „Deploy from a branch“, main, / (root)).
 *
 *   npm run build      (macht das CMS auch bei jedem Speichern)
 *
 * Ergebnis im Hauptordner (neben src/, assets/, content/ …):
 *   index.html, 404.html, .nojekyll
 *   <seite>/index.html            z.B. sketches/index.html   (Standardsprache)
 *   <sprache>/…                   z.B. en/index.html, en/sketches/index.html
 *   build/                        das minifizierte JS + CSS
 *   .site-files.json              Liste aller Dateien, die der Build erzeugt hat
 *
 * Medien werden NICHT kopiert: Die Seiten verlinken direkt auf assets/ im
 * Hauptordner ("./assets/…", "../assets/…"). Alle Pfade sind relativ und das
 * Script ist ein normales <script defer> – die Seite läuft auf GitHub Pages,
 * auf jedem Webserver und per Doppelklick von der Festplatte.
 *
 * Sicherheit (der Hauptordner enthält ja auch deinen Quellcode):
 *   - Gelöscht werden NUR Dateien, die ein früherer Build erzeugt hat
 *     (Liste in .site-files.json) – niemals src/, assets/, content/ usw.
 *   - Seiten dürfen nicht wie diese Ordner heißen (siehe RESERVED_HANDLES).
 *   - Es läuft immer nur ein Build gleichzeitig (Sperre in .cache/build.lock).
 *   - Erst wird ALLES fertig gerendert, dann in einem Rutsch geschrieben –
 *     bricht der Build vorher ab, bleibt die alte Seite unverändert stehen.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { ROOT, SRC, sharedConfig, normalizeBase } from './vite-shared.js';
import { readContent, RESERVED_HANDLES } from './content-store.js';
import { pageProps } from '../src/theme/lib/content.js';

const CACHE_DIR = path.join(ROOT, '.cache');
const SSR_DIR = path.join(CACHE_DIR, 'ssr');
const CLIENT_DIR = path.join(CACHE_DIR, 'client'); // Vite baut hierhin, wir kopieren nur build/
const LOCK_FILE = path.join(CACHE_DIR, 'build.lock');
const MANIFEST = path.join(ROOT, '.site-files.json');
const SITE_DIR = path.join(SRC, 'site');

// Diese Ordner im Hauptordner gehören NIE dem Build – hier wird nichts gelöscht
const PROTECTED = new Set(['src', 'assets', 'content', 'scripts', 'legacy', 'node_modules', '.git', '.cache', '.claude', 'graphify-out']);

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const toPosix = (p) => p.split(path.sep).join('/');

/** Wie viele Ordner liegt die Datei unter dem Hauptordner? → "./", "../", "../../" */
const rootFor = (rel) => {
  const depth = rel.split('/').length - 1;
  return depth === 0 ? './' : '../'.repeat(depth);
};

/**
 * Die von Vite erzeugte HTML-Vorlage für "Doppelklick-tauglich" machen:
 *   - <script type="module" crossorigin> → <script defer>  (Module sind bei file:// blockiert)
 *   - crossorigin bei CSS entfernen
 *   - "./build/…" → Platzhalter, der pro Seite durch den richtigen relativen Pfad ersetzt wird
 */
function prepareTemplate(html) {
  return html
    .replace(/<script type="module" crossorigin src="/g, '<script defer src="')
    .replace(/<link rel="stylesheet" crossorigin href="/g, '<link rel="stylesheet" href="')
    .replace(/"\.\/build\//g, '"<!--root-->build/');
}

// ---------------------------------------------------------------- Build-Sperre
function acquireLock() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  if (fs.existsSync(LOCK_FILE)) {
    const pid = Number(fs.readFileSync(LOCK_FILE, 'utf8'));
    let alive = false;
    try {
      process.kill(pid, 0); // wirft, wenn der Prozess nicht mehr läuft
      alive = true;
    } catch {
      /* alte Sperre von einem abgestürzten Build */
    }
    if (alive && pid !== process.pid) {
      throw new Error('Es läuft bereits ein Build (CMS oder npm run build). Bitte warten und erneut versuchen.');
    }
  }
  fs.writeFileSync(LOCK_FILE, String(process.pid));
}

const releaseLock = () => fs.rmSync(LOCK_FILE, { force: true });

// ---------------------------------------------------------------- Aufräumen
/** Nur Dateien löschen, die laut .site-files.json vom Build stammen. */
function removePreviousOutput() {
  let previous = [];
  try {
    previous = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).files || [];
  } catch {
    /* erster Build – nichts aufzuräumen */
  }
  const dirs = new Set();
  for (const rel of previous) {
    const first = rel.split('/')[0];
    // doppelte Absicherung: nie in geschützte Ordner, nur HTML / build/ / .nojekyll
    if (PROTECTED.has(first) || rel.includes('..')) continue;
    if (!(rel.endsWith('.html') || first === 'build' || rel === '.nojekyll')) continue;
    fs.rmSync(path.join(ROOT, rel), { force: true });
    for (let dir = path.posix.dirname(rel); dir !== '.'; dir = path.posix.dirname(dir)) dirs.add(dir);
  }
  // leere Ordner (z.B. von gelöschten Seiten) entfernen – tiefste zuerst
  for (const dir of [...dirs].sort((a, b) => b.length - a.length)) {
    const abs = path.join(ROOT, dir);
    if (fs.existsSync(abs) && fs.readdirSync(abs).length === 0) fs.rmdirSync(abs);
  }
  fs.rmSync(path.join(ROOT, 'build'), { recursive: true, force: true });
}

const listFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const abs = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(abs) : [abs];
  });

// ---------------------------------------------------------------- Build
async function main() {
  const started = Date.now();
  const { settings, pages } = readContent();
  const site = settings.site || {};
  // Nur für die 404-Seite (die GitHub unter beliebigen Adressen ausliefert) und hreflang
  const base = normalizeBase(site.basePath);
  if (!pages.index) throw new Error('content/pages/index.json fehlt – ohne Startseite kein Build.');

  // 1. Client → .cache/client/ (Vite schreibt nie direkt in den Hauptordner)
  await build({
    ...sharedConfig(),
    configFile: false,
    root: SITE_DIR,
    base: './', // relative Pfade
    publicDir: false,
    logLevel: 'warn',
    build: {
      outDir: CLIENT_DIR,
      emptyOutDir: true,
      assetsDir: 'build',
      modulePreload: { polyfill: false },
      cssCodeSplit: false, // CSS als eigene Datei im <head> (sonst steckt es im JS → Flackern)
      rollupOptions: {
        // ein einziges, klassisches Script (IIFE) statt ES-Modul → läuft auch per file://
        output: { format: 'iife', inlineDynamicImports: true },
      },
    },
  });
  console.log('✔ Client-Bundle gebaut');

  // 2. Server (SSR)
  await build({
    ...sharedConfig(),
    configFile: false,
    root: SITE_DIR,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    ssr: { noExternal: true, target: 'node' },
    build: {
      ssr: path.join(SITE_DIR, 'entry-server.jsx'),
      outDir: SSR_DIR,
      emptyOutDir: true,
      rollupOptions: { output: { format: 'esm', entryFileNames: 'entry-server.mjs' } },
    },
  });
  console.log('✔ Render-Bundle gebaut');

  // 3. Vorrendern – erst ALLES im Speicher, geschrieben wird erst am Ende
  const ssr = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.mjs')).href + `?t=${Date.now()}`);
  const { languages, defaultLang } = ssr.languageConfig(site);
  for (const handle of Object.keys(pages)) {
    if (RESERVED_HANDLES.includes(handle) || languages.includes(handle)) {
      throw new Error(`Die Seite „${handle}“ heißt wie ein reservierter Ordner bzw. eine Sprache – bitte im CMS umbenennen.`);
    }
  }
  const template = prepareTemplate(fs.readFileSync(path.join(CLIENT_DIR, 'index.html'), 'utf8'));
  const siteUrl = (site.url || '').replace(/\/$/, ''); // optional, für absolute hreflang-Links
  const output = []; // { rel, html }

  for (const lang of languages) {
    for (const handle of Object.keys(pages)) {
      if (handle === '404' && lang !== defaultLang) continue; // GitHub Pages kennt nur eine 404.html

      const prefix = lang === defaultLang ? '' : `${lang}/`;
      const rel =
        handle === '404' ? '404.html' : handle === 'index' ? `${prefix}index.html` : `${prefix}${handle}/index.html`;
      // 404.html wird von GitHub unter JEDER fehlenden Adresse gezeigt → dort absolute Pfade
      const root = handle === '404' ? base : rootFor(rel);

      ssr.setLanguageState({ lang, defaultLang, languages });
      const props = pageProps(settings, pages, handle, lang, root);
      const appHtml = ssr.render(props); // setzt intern auch den Pfad (root)

      const siteTitle = ssr.localize(site.title, lang);
      const pageTitle = ssr.localize(props.page.title, lang);
      const title = handle === 'index' ? siteTitle : `${pageTitle} – ${siteTitle}`;
      const description = ssr.localize(props.page.description, lang) || ssr.localize(site.description, lang) || '';
      const favicon = site.favicon ? ssr.asset(site.favicon) : '';

      // hreflang: absolute Adressen (vom Basis-Pfad aus), nicht relativ
      ssr.setRoot(base);
      const alternates =
        handle === '404'
          ? []
          : [
              ...languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${siteUrl}${ssr.pageUrl(handle, l)}" />`),
              `<link rel="alternate" hreflang="x-default" href="${siteUrl}${ssr.pageUrl(handle, defaultLang)}" />`,
            ];

      const head = [
        `<title>${escapeHtml(title)}</title>`,
        description && `<meta name="description" content="${escapeHtml(description)}" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        description && `<meta property="og:description" content="${escapeHtml(description)}" />`,
        `<meta property="og:locale" content="${lang}" />`,
        favicon && `<link rel="icon" href="${escapeHtml(favicon)}" />`,
        ...alternates,
      ]
        .filter(Boolean)
        .join('\n    ');

      const data = JSON.stringify(props).replace(/</g, '\\u003c');
      const html = template
        .replaceAll('<!--root-->', root)
        .replace('<!--lang-->', escapeHtml(lang))
        .replace('<!--head-->', head)
        .replace('<!--app-->', appHtml)
        .replace('<!--data-->', `<script id="__PORTFOLIO_DATA__" type="application/json">${data}</script>`);

      output.push({ rel, html });
    }
  }

  // 4. Schreiben: alte Ausgabe weg, neue in einem Rutsch hinein
  removePreviousOutput();

  const written = [];
  fs.cpSync(path.join(CLIENT_DIR, 'build'), path.join(ROOT, 'build'), { recursive: true });
  for (const abs of listFiles(path.join(ROOT, 'build'))) written.push(toPosix(path.relative(ROOT, abs)));

  for (const { rel, html } of output) {
    const abs = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, html);
    written.push(rel);
    console.log(`  • ${rel}`);
  }

  // GitHub Pages soll die Dateien nicht durch Jekyll schicken
  fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
  written.push('.nojekyll');

  fs.writeFileSync(
    MANIFEST,
    JSON.stringify({ note: 'Vom Build erzeugte Dateien – nicht von Hand bearbeiten.', files: written.sort() }, null, 2) + '\n',
  );

  console.log(
    `✔ Fertig: ${output.length} Seiten in ${languages.length} Sprache(n), ${((Date.now() - started) / 1000).toFixed(1)} s → Hauptordner`,
  );
}

try {
  acquireLock();
} catch (error) {
  console.error('✖ ' + error.message);
  process.exit(1);
}

main()
  .catch((error) => {
    console.error('✖ Build fehlgeschlagen:\n', error);
    process.exitCode = 1;
  })
  .finally(releaseLock);
