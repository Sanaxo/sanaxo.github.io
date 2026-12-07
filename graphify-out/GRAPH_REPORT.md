# Graph Report - C:\Users\Cif\Documents\portfolio  (2026-12-07)

## Corpus Check
- 8 files · ~33,164 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 346 nodes · 768 edges · 16 communities (10 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Theme-Helfer, Snippets & Sections
- CMS-Editor-Oberfläche
- i18n, Inspector & Seiten-Features
- Build & lokale CMS-API
- Architektur-Doku (AGENTS/README)
- Paket-Abhängigkeiten
- Vorschau & CMS-State
- Roddit
- Section-Fehlergrenze
- Feuer-Banner-Section
- Deploy-Workflow
- CMS-API-Client
- HTML-Einstiege
- Roddit-Skin-Liste
- Medienordner

## God Nodes (most connected - your core abstractions)
1. `cx()` - 30 edges
2. `useEditor()` - 30 edges
3. `useLang()` - 21 edges
4. `t()` - 15 edges
5. `useEdit()` - 14 edges
6. `Image()` - 12 edges
7. `asset()` - 11 edges
8. `resolveLink()` - 11 edges
9. `Site()` - 10 edges
10. `pageUrl()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `asset()` --references--> `base`  [EXTRACTED]
  src/theme/lib/helpers.js → scripts/preview-site.js
- `useSite() Kontext (pages, page, site, theme, lang, editor)` --shares_data_with--> `Ein Renderer: src/theme/lib/Site.jsx`  [INFERRED]
  README.md → AGENTS.md
- `Site-Features (src/site/features/, explizit in main.js aufgerufen)` --references--> `Built page HTML template (lang/head/app/data placeholders)`  [INFERRED]
  AGENTS.md → src/site/index.html
- `CMS-Arbeitsablauf (Sections, Blocks, Mediathek, Speichern baut automatisch)` --references--> `Lokale CMS-API (/__cms/content, /__cms/media, /__cms/build)`  [INFERRED]
  README.md → AGENTS.md
- `Basis-Pfad und Website-Adresse (hreflang)` --conceptually_related_to--> `Sprach-URLs (Standardsprache unter Basis-Pfad, sonst /<lang>/, pageUrl)`  [EXTRACTED]
  README.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Drei Render-Pfade ueber einen Renderer (SSR-Build, Hydration, CMS-Vorschau)** — agents_one_renderer, agents_build_pipeline, agents_iframe_postmessage, agents_ssr_safety [EXTRACTED 1.00]
- **Mehrsprachigkeits-System DE/EN** — agents_i18n, agents_translatable_settings, agents_locale_keys, agents_global_language_state, agents_language_urls, agents_language_detection, agents_language_preference, readme_language_switcher [EXTRACTED 1.00]
- **Inhalt bearbeiten -> speichern -> bauen -> veroeffentlichen** — readme_cms_workflow, agents_cms_state, agents_cms_local_api, agents_data_model, agents_build_pipeline, agents_github_pages_deploy [INFERRED 0.85]

## Communities (16 total, 6 thin omitted)

### Community 0 - "Theme-Helfer, Snippets & Sections"
Cohesion: 0.11
Nodes (38): usePointerTilt(), asset(), cx(), isExternal(), isExternalLink(), pageUrl(), resolveLink(), getDefaultLanguage() (+30 more)

### Community 1 - "CMS-Editor-Oberfläche"
Cohesion: 0.10
Nodes (40): App(), Icon(), icons, DETECTION_OPTIONS, Inspector(), LanguageSettings(), PageInspector(), SectionInspector() (+32 more)

### Community 2 - "i18n, Inspector & Seiten-Features"
Cohesion: 0.08
Nodes (38): Fields(), languageFromTimeZone(), ZONES, jsEnabled(), alreadyDetectedThisSession(), cameFromThisSite(), detectLanguage(), languageDetection() (+30 more)

### Community 3 - "Build & lokale CMS-API"
Cohesion: 0.07
Nodes (36): escapeHtml(), main(), SITE_DIR, SSR_DIR, cmsApi(), CONTENT_DIR, isValidHandle(), listMedia() (+28 more)

### Community 4 - "Architektur-Doku (AGENTS/README)"
Cohesion: 0.08
Nodes (41): AGENTS.md - Hinweise fuer KI-Agenten, Build-Pipeline (scripts/build-site.js: Client-Build + SSR + renderToString je Seite x Sprache), Lokale CMS-API (/__cms/content, /__cms/media, /__cms/build), Nachrichtenprotokoll pagebuilder-cms / pagebuilder-preview, CMS-State (Reducer, ops.*, EDIT mit Undo-Gruppierung < 900 ms), CSS-freie Theme-Module (schema.js, content.js, helpers.js, i18n.js, settings.schema.js), Datenmodell (content/settings.json + content/pages/<handle>.json, Section/Block), GitHub-Pages-Deploy (.github/workflows/deploy.yml) (+33 more)

### Community 5 - "Paket-Abhängigkeiten"
Cohesion: 0.07
Nodes (26): dependencies, react, react-dom, description, devDependencies, sass, vite, @vitejs/plugin-react (+18 more)

### Community 6 - "Vorschau & CMS-State"
Cohesion: 0.16
Nodes (16): post(), Preview(), findSection(), getSectionList(), GROUPS, initialState, uid(), getLanguages() (+8 more)

### Community 7 - "Roddit"
Cohesion: 0.23
Nodes (18): colorFor(), compactNumber(), formatAge(), highlight(), matchesSearch(), plainText(), randomInt(), readStored() (+10 more)

### Community 10 - "Deploy-Workflow"
Cohesion: 0.67
Nodes (3): build job (npm ci, npm run build, upload dist), deploy job (actions/deploy-pages), Deploy to GitHub Pages workflow

## Knowledge Gaps
- **72 isolated node(s):** `name`, `version`, `private`, `type`, `description` (+67 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `asset()` connect `Theme-Helfer, Snippets & Sections` to `i18n, Inspector & Seiten-Features`, `Build & lokale CMS-API`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `base` connect `Build & lokale CMS-API` to `Theme-Helfer, Snippets & Sections`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _72 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Theme-Helfer, Snippets & Sections` be split into smaller, more focused modules?**
  _Cohesion score 0.11046171829339567 - nodes in this community are weakly interconnected._
- **Should `CMS-Editor-Oberfläche` be split into smaller, more focused modules?**
  _Cohesion score 0.10014513788098693 - nodes in this community are weakly interconnected._
- **Should `i18n, Inspector & Seiten-Features` be split into smaller, more focused modules?**
  _Cohesion score 0.07767722473604827 - nodes in this community are weakly interconnected._
- **Should `Build & lokale CMS-API` be split into smaller, more focused modules?**
  _Cohesion score 0.070578231292517 - nodes in this community are weakly interconnected._