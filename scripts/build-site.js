/**
 * Baut die statische Portfolio-Seite nach dist/ (für GitHub Pages).
 *
 *   npm run build
 *
 * Ablauf:
 *   1. Client-Bundle bauen: src/site/main.js (+ alle Features, Sections, SCSS)
 *      → minifiziert nach dist/build/
 *   2. Server-Bundle bauen (nur zum Vorrendern, landet in .cache/)
 *   3. Jede Seite in jeder Sprache zu HTML rendern:
 *        Standardsprache  → dist/index.html, dist/sketches/index.html, …
 *        weitere Sprachen → dist/en/index.html, dist/en/sketches/index.html, …
 *   4. Medien aus assets/ nach dist/assets/ kopieren
 *      (assets/ bleibt die einzige "echte" Quelle – dist/ ist komplett generiert)
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { ROOT, SRC, ASSETS_DIR, DIST_DIR, sharedConfig, normalizeBase } from './vite-shared.js';
import { readContent } from './content-store.js';
import { pageProps } from '../src/theme/lib/content.js';

const SSR_DIR = path.join(ROOT, '.cache', 'ssr');
const SITE_DIR = path.join(SRC, 'site');

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function main() {
  const started = Date.now();
  const { settings, pages } = readContent();
  const site = settings.site || {};
  const base = normalizeBase(site.basePath);
  if (!pages.index) throw new Error('content/pages/index.json fehlt – ohne Startseite kein Build.');

  // 1. Client
  await build({
    ...sharedConfig(),
    configFile: false,
    root: SITE_DIR,
    base,
    publicDir: false, // Medien kopieren wir selbst (Schritt 4)
    logLevel: 'warn',
    build: {
      outDir: DIST_DIR,
      emptyOutDir: true,
      assetsDir: 'build', // JS/CSS nach dist/build/, damit dist/assets/ nur deine Medien enthält
    },
  });
  console.log('✔ Client-Bundle gebaut (dist/build/)');

  // 2. Server (SSR)
  await build({
    ...sharedConfig(),
    configFile: false,
    root: SITE_DIR,
    base,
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
  const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const siteUrl = (site.url || '').replace(/\/$/, ''); // optional, für absolute hreflang-Links
  let count = 0;

  for (const lang of languages) {
    for (const handle of Object.keys(pages)) {
      if (handle === '404' && lang !== defaultLang) continue; // GitHub Pages kennt nur eine 404.html

      ssr.setLanguageState({ lang, defaultLang, languages });
      const props = pageProps(settings, pages, handle, lang);
      const appHtml = ssr.render(props);

      const siteTitle = ssr.localize(site.title, lang);
      const pageTitle = ssr.localize(props.page.title, lang);
      const title = handle === 'index' ? siteTitle : `${pageTitle} – ${siteTitle}`;
      const description = ssr.localize(props.page.description, lang) || ssr.localize(site.description, lang) || '';
      const favicon = site.favicon ? ssr.asset(site.favicon) : '';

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
        .replace('<!--lang-->', escapeHtml(lang))
        .replace('<!--head-->', head)
        .replace('<!--app-->', appHtml)
        .replace('<!--data-->', `<script id="__PORTFOLIO_DATA__" type="application/json">${data}</script>`);

      const langDir = lang === defaultLang ? DIST_DIR : path.join(DIST_DIR, lang);
      const file =
        handle === '404'
          ? path.join(DIST_DIR, '404.html')
          : handle === 'index'
            ? path.join(langDir, 'index.html')
            : path.join(langDir, handle, 'index.html');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
      count++;
      console.log(`  • ${path.relative(ROOT, file).replace(/\\/g, '/')}`);
    }
  }

  // 4. Medien kopieren
  if (fs.existsSync(ASSETS_DIR)) fs.cpSync(ASSETS_DIR, path.join(DIST_DIR, 'assets'), { recursive: true });
  console.log('✔ Medien kopiert (assets/ → dist/assets/)');

  // GitHub Pages soll die Dateien nicht durch Jekyll schicken
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '');

  console.log(`✔ Fertig: ${count} Seiten in ${languages.length} Sprache(n), ${((Date.now() - started) / 1000).toFixed(1)} s → dist/`);
}

main().catch((error) => {
  console.error('✖ Build fehlgeschlagen:\n', error);
  process.exit(1);
});
