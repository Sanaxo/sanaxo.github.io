/**
 * Baut die statische Portfolio-Seite nach docs/ (für GitHub Pages).
 *
 *   npm run build      (macht das CMS auch bei jedem Speichern)
 *
 * Ablauf:
 *   1. Client-Bundle bauen: src/site/main.js (+ alle Features, Sections, SCSS)
 *      → EINE minifizierte JS-Datei + CSS in docs/build/
 *   2. Server-Bundle bauen (nur zum Vorrendern, landet in .cache/)
 *   3. Jede Seite in jeder Sprache mit React zu HTML rendern:
 *        Standardsprache  → docs/index.html, docs/sketches/index.html, …
 *        weitere Sprachen → docs/en/index.html, docs/en/sketches/index.html, …
 *   4. Medien aus assets/ nach docs/assets/ kopieren
 *
 * Alle Pfade in der fertigen Seite sind RELATIV ("./build/…", "../assets/…") und das
 * Script ist ein normales <script defer> (kein type="module"). Deshalb funktioniert
 * docs/ überall: auf GitHub Pages (auch im Unterordner), auf jedem Webserver und
 * per Doppelklick direkt von der Festplatte.
 *
 * docs/ wird bei jedem Build komplett neu erzeugt – nicht von Hand bearbeiten.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { ROOT, SRC, ASSETS_DIR, OUT_DIR, sharedConfig, normalizeBase } from './vite-shared.js';
import { readContent } from './content-store.js';
import { pageProps } from '../src/theme/lib/content.js';

const SSR_DIR = path.join(ROOT, '.cache', 'ssr');
const SITE_DIR = path.join(SRC, 'site');

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Wie viele Ordner liegt die Datei unter docs/? → "./", "../", "../../" */
const rootFor = (file) => {
  const depth = path.relative(OUT_DIR, path.dirname(file)).split(path.sep).filter(Boolean).length;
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

async function main() {
  const started = Date.now();
  const { settings, pages } = readContent();
  const site = settings.site || {};
  // Nur für die 404-Seite (die GitHub unter beliebigen Adressen ausliefert) und hreflang
  const base = normalizeBase(site.basePath);
  if (!pages.index) throw new Error('content/pages/index.json fehlt – ohne Startseite kein Build.');

  // 1. Client
  await build({
    ...sharedConfig(),
    configFile: false,
    root: SITE_DIR,
    base: './', // relative Pfade
    publicDir: false, // Medien kopieren wir selbst (Schritt 4)
    logLevel: 'warn',
    build: {
      outDir: OUT_DIR,
      emptyOutDir: true,
      assetsDir: 'build', // JS/CSS nach docs/build/, damit docs/assets/ nur deine Medien enthält
      modulePreload: { polyfill: false },
      cssCodeSplit: false, // CSS als eigene Datei im <head> (sonst steckt es im JS → Flackern)
      rollupOptions: {
        // ein einziges, klassisches Script (IIFE) statt ES-Modul → läuft auch per file://
        output: { format: 'iife', inlineDynamicImports: true },
      },
    },
  });
  console.log('✔ Client-Bundle gebaut (docs/build/)');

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

  // 3. Vorrendern – jede Seite in jeder Sprache
  const ssr = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.mjs')).href + `?t=${Date.now()}`);
  const { languages, defaultLang } = ssr.languageConfig(site);
  const template = prepareTemplate(fs.readFileSync(path.join(OUT_DIR, 'index.html'), 'utf8'));
  const siteUrl = (site.url || '').replace(/\/$/, ''); // optional, für absolute hreflang-Links
  let count = 0;

  for (const lang of languages) {
    for (const handle of Object.keys(pages)) {
      if (handle === '404' && lang !== defaultLang) continue; // GitHub Pages kennt nur eine 404.html

      const langDir = lang === defaultLang ? OUT_DIR : path.join(OUT_DIR, lang);
      const file =
        handle === '404'
          ? path.join(OUT_DIR, '404.html')
          : handle === 'index'
            ? path.join(langDir, 'index.html')
            : path.join(langDir, handle, 'index.html');
      // 404.html wird von GitHub unter JEDER fehlenden Adresse gezeigt → dort absolute Pfade
      const root = handle === '404' ? base : rootFor(file);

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
              ...languages.map(
                (l) => `<link rel="alternate" hreflang="${l}" href="${siteUrl}${ssr.pageUrl(handle, l)}" />`,
              ),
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

      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
      count++;
      console.log(`  • ${path.relative(ROOT, file).replace(/\\/g, '/')}`);
    }
  }

  // 4. Medien kopieren
  if (fs.existsSync(ASSETS_DIR)) fs.cpSync(ASSETS_DIR, path.join(OUT_DIR, 'assets'), { recursive: true });
  console.log('✔ Medien kopiert (assets/ → docs/assets/)');

  // GitHub Pages soll die Dateien nicht durch Jekyll schicken
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');

  console.log(`✔ Fertig: ${count} Seiten in ${languages.length} Sprache(n), ${((Date.now() - started) / 1000).toFixed(1)} s → docs/`);
}

main().catch((error) => {
  console.error('✖ Build fehlgeschlagen:\n', error);
  process.exit(1);
});
