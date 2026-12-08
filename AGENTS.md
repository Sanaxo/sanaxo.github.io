# AGENTS.md – Hinweise für KI-Agenten

Dieses Repo ist ein **lokaler React-Pagebuilder** (Shopify-Theme-Customizer-Prinzip) plus das
**Theme** einer statischen, **mehrsprachigen (DE/EN)** Portfolio-Seite für GitHub Pages.
Die Benutzerin/der Benutzer kann gut HTML, CSS/SCSS und JavaScript, aber wenig React →
**Code HTML-nah und einfach halten**, deutsch kommentieren, keine schweren Abstraktionen.

## Wissensgraph (graphify)

Für Architekturfragen zuerst `graphify-out/GRAPH_REPORT.md` und `graphify-out/graph.json` lesen.
Nach größeren Änderungen aktualisieren (`/graphify . --update`). `.graphifyignore` schließt
`legacy/`, `node_modules/`, `assets/`, `.cache/` und die generierte Seite (`build/`, Seiten-HTML) aus.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm install` | Abhängigkeiten (react 18, vite 5, sass 1.77, @vitejs/plugin-react) |
| `npm run dev` | CMS auf http://localhost:5173 (`/` wird auf `src/cms/index.html` umgeschrieben) |
| `npm run build` | `scripts/build-site.js` → statische Seite direkt in den Hauptordner (wird committet, Pages liefert `/ (root)` aus) |
| `npm run preview` | Hauptordner lokal ausliefern (Port 4173, `-- --no-open` ohne Browser) |
| `npm run new:section -- <kebab-name> "<Name>"` | Section-Gerüst in `src/theme/sections/` |
| `npm run new:snippet -- <PascalName>` | Snippet-Gerüst in `src/theme/snippets/` |

Keine Tests/Linter. **Verifikation = `npm run build` ohne Fehler und ohne Sass-Warnungen**,
CMS-Vorschau ohne Fehlerkästen, gebaute Seite (`npm run preview`) ohne Konsolen-/Hydration-Fehler
in **beiden Sprachen** (`/` und `/en/`). Node ≥ 18 (getestet mit 18.16).

## Ordner

```
src/theme/    Theme: sections/, snippets/, hooks/, locales/, styles/, lib/, settings.schema.js
src/site/     Client der fertigen Seite: main.js, features/, lib/page-data.js, hydrate.jsx,
              entry-server.jsx (nur Build), index.html (Vorlage mit <!--lang/head/app/data-->)
src/cms/      Editor-App: index.html, preview.html, main.jsx, App.jsx, state.js, components/, preview/
assets/       Medien (einzige Quelle). Dev: Vite liefert sie direkt unter /assets/ aus.
content/      settings.json + pages/<handle>.json (vom CMS geschrieben)
scripts/      Node-Tooling: vite-shared.js, build-site.js, preview-site.js, cms-api.js,
              content-store.js, new-section.js, new-snippet.js
(Hauptordner) Build-Ausgabe, WIRD COMMITTET (GitHub Pages „Deploy from branch“ main, / (root)):
              index.html, 404.html, <seite>/index.html, <lang>/…, build/ (JS/CSS), .nojekyll,
              .site-files.json (Liste der generierten Dateien). Medien NICHT kopiert → direkt assets/.
              Kein CI – gebaut wird lokal im CMS.
legacy/       alte Stände, nur Referenz, gitignored – nichts daraus importieren
```

## Architektur

```
content/*.json ──(GET/PUT /__cms/content)──► CMS (src/cms)  ──postMessage──► src/cms/preview.html (iframe)
                                                │                                      │
                                                │ Schemas ◄────────postMessage─────────┤
                                                ▼                                      ▼
                                   scripts/cms-api.js (Vite-Plugin)        src/theme/lib/Site.jsx ◄── EIN Renderer
                                                                                       ▲
scripts/build-site.js: Vite-Client-Build (root src/site, base './', IIFE) → .cache/client → build/ im Hauptordner
                       + SSR-Build → .cache/ssr/entry-server.mjs → renderToString je Seite × Sprache
                       + Seiten-HTML in den Hauptordner (keine Medien-Kopie)
```

* **Ein Renderer:** `src/theme/lib/Site.jsx` (Header-Gruppe, Seiten-Sections, Footer-Gruppe).
  Genutzt von `entry-server.jsx`, `hydrate.jsx` und `src/cms/preview/preview.jsx` (`editor=true`).
* **Registry:** `src/theme/lib/registry.js` per `import.meta.glob('../sections/*.jsx', { eager: true })`.
  Dateiname = Section-Typ.
* **iframe + postMessage:** Sections importieren SCSS; das CMS darf Sections nicht importieren
  (sonst Theme-CSS im CMS-UI). Die Vorschau schickt `getSchemas()` ans CMS.
  Das CMS importiert aus `src/theme/` nur CSS-freie Module: `lib/schema.js`, `lib/content.js`,
  `lib/helpers.js`, `lib/i18n.js`, `settings.schema.js` – **diese dürfen nie (S)CSS importieren.**
* **`src/theme/lib/content.js` wird vom Build direkt in Node importiert** → keine Imports,
  kein `import.meta.glob` darin. Alles Sprachabhängige für den Build kommt aus dem SSR-Bundle
  (`entry-server.jsx` re-exportiert `localize`, `languageConfig`, `setLanguageState`, `pageUrl`, `asset`).
* **Nachrichten:** CMS→Vorschau `{source:'pagebuilder-cms', type:'render', settings, page, pages, lang, selection, scroll}`.
  Vorschau→CMS `{source:'pagebuilder-preview', type:'ready'|'schemas'|'select'|'navigate'(handle, lang)}`.
* **Lokale API** (nur Dev): `GET/PUT /__cms/content`, `GET/POST/DELETE /__cms/media?path=`,
  `POST /__cms/build`. `PUT /__cms/content` schreibt alles und löscht fehlende Seiten-JSONs.
  `safeMediaPath` hält Uploads in `assets/`.
* Dev-Watcher ignoriert `content/ legacy/ .cache/ graphify-out/ assets/ build/` und alle `.html` außerhalb von `src/`;
  `optimizeDeps.entries` = die zwei CMS-HTML-Dateien.

## Relative Pfade & statische Ausgabe (Hauptordner)

* Die gebaute Seite muss per **GitHub Pages, beliebigem Webserver, Unterordner UND `file://`**
  (Doppelklick) funktionieren. Deshalb:
  * **Alle URLs relativ:** `helpers.js` hält einen Modulzustand `root` (`setRoot/getRoot`).
    `asset()` und `pageUrl()` bauen `root + pfad`. `root` ist pro Seite `./`, `../`, `../../`
    (Build: `rootFor(file)`), im CMS/Dev `/`, in `404.html` der absolute Basis-Pfad.
    `root` steckt in den Seitendaten (`pageProps(…, root)`), `Site.jsx` und `readPageData()` setzen ihn.
    **Nie** absolute Pfade (`/assets/…`) direkt ins HTML schreiben – immer `asset()`/`<Image>`.
  * **Klassisches Script:** Client-Build als IIFE (`format: 'iife'`, `inlineDynamicImports`,
    `modulePreload.polyfill: false`, `cssCodeSplit: false` → eigene CSS-Datei). `prepareTemplate()`
    ersetzt `<script type="module" crossorigin>` durch `<script defer>` und `./build/` durch `<!--root-->build/`.
    Keine dynamischen `import()` einbauen (IIFE kann nicht splitten).
  * **Ordner-Links bei file://:** Feature `local-file-links.js` + `navigableUrl()` in `page-data.js`
    hängen `index.html` an. Online bleiben URLs ohne `index.html`.
* **Ausgabe im Hauptordner – Sicherheitsregeln in `build-site.js`:**
  * Gelöscht wird nur, was in `.site-files.json` steht (HTML, `build/`, `.nojekyll`), nie etwas in
    `PROTECTED` (src, assets, content, scripts, legacy, node_modules, .git, .cache, .claude, graphify-out).
    Die Liste wird bei jedem Build aus den aktuellen Seiten neu geschrieben → neue CMS-Seiten automatisch dabei.
  * `RESERVED_HANDLES` (content-store.js) + Sprachcodes dürfen keine Seiten-Handles sein (CMS-Speichern
    und Build lehnen ab).
  * Sperre `.cache/build.lock` (PID) → nie zwei Builds gleichzeitig. Erst alles rendern, dann schreiben.
* Prüfen: Headless-Chrome `--dump-dom file:///…/index.html` → `<html class="js">` = React lief;
  jede verlinkte Datei muss existieren (src/href/url() relativ zur HTML-Datei auflösen).

## Mehrsprachigkeit (src/theme/lib/i18n.js)

* Konfiguration in `content/settings.json → site`: `languages: ["de","en"]`, `defaultLanguage`,
  `languageDetection: off|browser|geo|browser_geo`, optional `url` (für absolute hreflang).
* **Inhalte:** übersetzbar sind Settings vom Typ `text|textarea|richtext` (oder `translatable: true`).
  Wert = String (alle Sprachen) **oder** `{ "de": …, "en": … }`, optional `"t:<key>"`.
  `SectionRenderer` ruft `localizeSettings()` auf → **Section-Komponenten bekommen fertige Strings.**
  Seiten-`title/navLabel/description` und `site.title/description` werden in `Site.jsx` lokalisiert.
* **Feste Texte:** `t('pfad.key', vars)` mit `src/theme/locales/<lang>.json` (`{{var}}`-Platzhalter,
  Fallback Standardsprache, sonst Key). Neue UI-Strings im Theme **immer** als Key in allen Locale-Dateien.
* **Globaler Sprachzustand:** `setLanguageState()` wird zu Beginn jedes `Site`-Renders gesetzt
  (und in `readPageData()` vor Hydration/Features). `t()`, `pageUrl()`, `resolveLink()` lesen ihn.
  Deshalb funktionieren Links/Keys in Sections ohne Props.
* **URLs:** Standardsprache im Hauptordner, andere unter `<lang>/`. `pageUrl(handle, lang?)`.
  404 nur einmal (`404.html`, Standardsprache).
* CMS: `ui.lang` (TopBar `LanguageSwitch`), `useLang()` in `src/cms/context.js` →
  `{ lang, languages, defaultLang, L }`. `Fields` im Inspector nutzt `getLocalizedRaw/setLocalized`
  (bleibt ein String, solange nur die Standardsprache bearbeitet wird). Titel im CMS immer mit `L()` anzeigen
  (Werte können Objekte sein → nie roh rendern).

## Features (src/site/features/)

* Je allgemeine Funktion eine Datei, `export default function name(data)`; in `src/site/main.js`
  explizit importiert und aufgerufen (keine Auto-Registry – Reihenfolge soll sichtbar sein).
  `data = { settings, page, pages, lang }` aus `src/site/lib/page-data.js` (dort auch `storage`,
  `urlForLanguage`, `getLanguageConfig`).
* Features laufen nur auf der gebauten Seite (nicht in der CMS-Vorschau, nicht im SSR).
* Vorhanden: `js-enabled.js` (no-js → js), `language-detection.js` (gibt `true` zurück, wenn
  umgeleitet wird → dann keine Hydration), `language-preference.js` (Klick auf `[data-lang-switch]`
  → localStorage `portfolio.language`). Zeitzonen-Tabelle: `features/data/timezone-languages.js`.
* Spracherkennung bewusst **ohne** externen Geo-IP-Dienst (statische Seite, DSGVO); „geo“ = Zeitzone.

## Datenmodell

`content/settings.json`
```json
{
  "site":   { "title", "description", "languages", "defaultLanguage", "languageDetection", "basePath": "/", "url", "favicon" },
  "theme":  { "<id aus src/theme/settings.schema.js>": "<wert>" },
  "layout": { "header": [Section], "footer": [Section] }
}
```
`content/pages/<handle>.json` (`[a-z0-9-]`, `index` = Start, `404` = Fehlerseite)
```json
{ "title", "navLabel", "description", "showInNav": true, "navOrder": 1, "sections": [Section] }
```
`Section = { id, type, settings, blocks: [Block], disabled?, anchor? }`, `Block = { id, type, settings, disabled? }`.
Settings werden beim Rendern mit Schema-Defaults gemerged. Links (`link`) als `page:<handle>`, URL,
`/assets/…` oder `#anker`; `ops.renamePage` ersetzt `"page:alt"` im ganzen Inhalt.
Medien immer `/assets/...` speichern und mit `asset()` / `<Image>` ausgeben.

## Section-Konventionen (src/theme/sections/<type>.jsx)

Für Menschen gibt es ein Schritt-für-Schritt-Tutorial im README („Tutorial: Eigene Sections und
Snippets erstellen“, Beispiel Section `zitate` + Snippet `Stars`). Wenn sich Konventionen ändern,
das Tutorial mit anpassen – sein Code ist getestet und soll lauffähig bleiben.

```jsx
import './<type>.scss';
export const schema = { name, icon, description, groups?, limit?, max_blocks?, settings: [], blocks: [], presets: [] };
export default function Name({ settings, blocks, section }) { … }
```
* Schema JSON-serialisierbar (geht per postMessage). Labels im Schema = CMS-Sprache (Deutsch).
* Block-Root bekommt `{...block.attrs}` (`data-block-id` für Klick-Auswahl).
* Setting-Typen: siehe `src/cms/components/SettingField.jsx`; neuer Typ → dort + README-Tabelle.
* **SSR-sicher:** kein `window`/`document` im Render, nur in Effekten; Server- und Client-Render
  identisch. Portale nur wenn geöffnet. `prefers-reduced-motion` beachten.
* Keine neuen Abhängigkeiten ohne guten Grund (kein Router, kein State-Manager, kein UI-Kit,
  kein TypeScript, keine i18n-Library).

## Header-Navigation

* Menüpunkte sind Blocks der Section `header`: `page` (`settings.page` = Handle, `label` optional,
  sonst `navLabel`/`title` der Seite) und `link` (`label`, `link`, `icon`). Reihenfolge = Block-Reihenfolge.
* `show_pages` (Standard aus) hängt zusätzlich alle Seiten mit `showInNav` an, die noch nicht als
  `page`-Block im Menü stehen. `itemLabel(…, pages)` im CMS zeigt bei `page`-Blocks den Seitennamen.

## Roddit (src/theme/sections/roddit*)

* Fiktives Forum zum Vorstellen von Web-Designs, Seite `content/pages/roddit.json`, Posts = Blocks
  (`post`), Bilder in `assets/roddit/`.
* Große Section mit Bausteinen im Unterordner `sections/roddit/` (Post.jsx, helpers.js, skins.js,
  skins/*.scss). Unterordner werden von der Registry ignoriert – nur `sections/*.jsx` sind Sections.
* Skins sind reines CSS: Klasse `.roddit-app--<skin>` + Variablen `--r-*`; skin-spezifisches Markup
  (`__chrome`, `__taskbar`, `__boot`, `__clock`) ist immer gerendert und per CSS ausgeblendet.
  Jede Skin-Datei wird in `roddit.jsx` importiert (dadurch bekommt sie die Mixin-Injektion).
* Browser-only-Zustand (Stimmen, Merkliste, Beitreten) über `useStoredState` (liest localStorage erst
  im Effekt), Uhr über `useClock`, Zufallsreihenfolge erst nach dem Mount → kein Hydration-Mismatch.
* Mitglieder/online: `useRandomStats(key, min, max, onlinePercent)` würfelt beim ersten Besuch und speichert
  in `roddit.stats.<sectionId>`; liegt der gespeicherte Wert außerhalb der CMS-Grenzen, wird neu gewürfelt.
  Vor dem Mount (SSR) wird `…` angezeigt. Settings: `members_min`, `members_max`, `online_percent`.
* Suche: `searchWords()` + `matchesSearch()` filtern `sorted` (alle Posts) **vor** dem Paginieren
  (`visible`); Suchänderung setzt `visible` zurück. `highlight()` markiert Treffer im Titel
  (nutzt `createElement`, weil `helpers.js` kein JSX enthalten darf).
* Skin-Wechsel: `changeSkin()` setzt Klasse `is-skin-changing` (per rAF neu), Keyframe `roddit-skin-in`
  300 ms ease-in in `roddit.scss`; `onAnimationEnd` entfernt die Klasse.
* Layout: Setting `layout` = `fullscreen` (Standard; Section ohne `.container`, App `height: calc(100dvh - var(--roddit-top-offset, 92px))`,
  volle Breite, Banner-Inhalt per `padding-inline: max(…)` auf 1240 px zentriert) oder `framed` (alt, `height`-Setting).
  Echtes Vollbild: `appRef.requestFullscreen()`, Zustand über `fullscreenchange` → Klasse `is-fullscreen`.
* Endlos-Scroll: IntersectionObserver mit `root` = `.roddit-app__screen` (eigener Scroll-Container).
  Im Editor werden immer alle Posts gerendert (Klick-Auswahl jedes Blocks).
* Keine echten Marken/Logos nachbauen (eigenes „r“-Logo, keine Betriebssystem-/Konsolen-Logos).

## SCSS-Konventionen

* `scripts/vite-shared.js` injiziert `@use "mixins" as *;` in jede `.scss` unter `src/theme/`.
  Mixins: `mobile`, `tablet-and-up`, `below-desktop`, `desktop`, `container`, `glass`, `clickable`,
  `legacy-hover`, `heading-font`, `visually-hidden`.
* Sass „legacy“-API mit `includePaths`, sass gepinnt auf 1.77.8.
* Per `@use` eingebundene Partials bekommen die Mixins **nicht** automatisch → dort selbst
  `@use "mixins" as *;` schreiben (oder die Datei wie die Roddit-Skins aus der JSX importieren).
* Mixins mit verschachtelten Regeln (`clickable`, `legacy-hover`) ans **Ende** eines Blocks
  (sonst `mixed-decls`-Warnungen).
* Farben/Abstände über CSS-Variablen aus `settings.schema.js` (`cssVar`, optional `cssUnit`).
* **Bilder nie per `cssVar`:** relative `url()` in Custom Properties wird relativ zur nutzenden CSS-Datei
  (`build/style.css`) aufgelöst. Bild-Settings nutzen `cssSelector` + `cssProperty` → direkte Regel im
  Inline-`<style>` von `Site.jsx` (relativ zur Seite).
* `backdrop-filter` macht `position: fixed`-Kinder relativ → im Header unter Desktop deaktiviert.

## CMS (src/cms/)

* `state.js`: Reducer + `ops.*`; `dispatch({ type: 'EDIT', fn, key })`, `fn(draft, state)` mutiert
  einen `structuredClone`, Rückgabe = UI-Patch; gleicher `key` < 900 ms = ein Undo-Schritt.
* `context.js`: `useEditor()` (`state, dispatch, save, dirty, toast, build, runBuild`), `useEdit()`, `useLang()`.
* **Speichern = Build:** `save()` in `App.jsx` ruft nach `PUT /__cms/content` automatisch `runBuild()`
  (`POST /__cms/build`). Läuft schon ein Build, wird genau einer nachgeholt (`buildAgain`-Ref).
  Status `build = { status: idle|running|ok|error, log, finishedAt }` zeigt `BuildButton` in der TopBar,
  Details im `BuildModal`. Die Build-Ausgabe ist vom Dev-Watcher ausgeschlossen → kein Reload durch den Build.
* Vorschau (`Preview.jsx`): iframe immer in echter Gerätebreite (`WIDTHS` 1440/820/390), per
  `transform: scale()` in die Spalte eingepasst (ResizeObserver auf `.preview__area`). Nie wieder auf
  Spaltenbreite rendern – sonst greifen andere Breakpoints als im Browser.
* Styles `src/cms/styles/cms.scss` (dunkles UI, Akzent `#7784be`), Vorschau-Overlays `src/cms/preview/preview.scss`.

## Dos & Don'ts

* ✅ Neue Seitenfunktion ohne Section-Bezug → `src/site/features/<name>.js` + Aufruf in `main.js`.
* ✅ Neue UI-Texte → Keys in **allen** `src/theme/locales/*.json`.
* ✅ Nach Änderungen `npm run build` und beide Sprachen prüfen; README (Deutsch, für Menschen) und
  diese Datei aktuell halten.
* ❌ Generierte Dateien (Seiten-HTML, `build/`, `.site-files.json`) nicht von Hand bearbeiten.
* ❌ Medien nie in die Ausgabe kopieren – die Seite verlinkt direkt `assets/`.
* ❌ Medien nicht doppelt ablegen – nur `assets/`.
* ❌ Keine Server-Funktionen in der fertigen Seite (GitHub Pages ist statisch).
* ❌ Section-Typen nicht umbenennen, ohne `content/**/*.json` anzupassen.
