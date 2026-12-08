# Portfolio-Pagebuilder

Ein lokaler **Pagebuilder im Stil des Shopify-Theme-Customizers** – gebaut mit React.
Das CMS läuft nur auf deinem PC. Daraus entsteht eine **statische Portfolio-Seite**
(vorgerendertes HTML + etwas JavaScript) auf **Deutsch und Englisch**, die auf **GitHub Pages** läuft.

```
┌───────────────┬──────────────────────────────┬─────────────────┐
│ Sections      │                              │ Einstellungen   │
│  Header       │       Live-Vorschau          │  Überschrift    │
│  ├ Hero       │   (genau wie die echte Seite)│  Bild           │
│  ├ Karten     │                              │  Layout …       │
│  └ Footer     │                              │                 │
└───────────────┴──────────────────────────────┴─────────────────┘
```

---

## Schnellstart

Voraussetzung: [Node.js](https://nodejs.org) ab Version 18.

```powershell
npm install
```

```powershell
npm run dev
```

Dann <http://localhost:5173> öffnen – das ist das CMS.

| Befehl | Was passiert |
| --- | --- |
| `npm run dev` | Startet das CMS (Editor + Live-Vorschau) |
| `npm run build` | Baut die fertige Seite in den Hauptordner (macht das CMS bei jedem Speichern automatisch) |
| `npm run preview` | Zeigt die gebaute Seite lokal an (oder `index.html` im Projektordner doppelklicken) |
| `npm run new:section -- name "Anzeigename"` | Legt eine neue Section an |
| `npm run new:snippet -- Name` | Legt ein neues Snippet an |

---

## So arbeitest du mit dem CMS

* **Seite wählen** – oben links im Seiten-Menü. Dort auch „Neue Seite“.
* **Sprache wählen** – `DE | EN` oben links. Alle Textfelder (mit Sprach-Badge) bearbeiten dann
  diese Sprache. Leere Felder übernehmen automatisch den Text der Standardsprache.
* **Section auswählen** – links in der Liste oder direkt in der Vorschau anklicken.
* **Bearbeiten** – rechts erscheinen alle Felder der Section. Änderungen sieht man sofort.
* **Gerät** (Desktop / Tablet / Handy, oben Mitte) – die Vorschau rendert in der echten Breite
  (1440 / 820 / 390 px) und wird bei Bedarf verkleinert (Anzeige unten rechts, z.B. „1440 px · 65 %“).
  So sieht die Vorschau genau aus wie im Browser.
* **Blocks** – manche Sections haben Unter-Elemente (z.B. Bilder einer Galerie, Karten,
  Buttons). Sie stehen eingerückt unter der Section und lassen sich hinzufügen,
  ausblenden, duplizieren und per Drag & Drop sortieren.
* **Sortieren** – Sections und Blocks am Griff (⋮⋮) ziehen.
* **Ausblenden** – Auge-Symbol. Ausgeblendete Sections bleiben gespeichert, erscheinen aber nicht.
* **Header & Footer** – gelten für alle Seiten.
* **Menü im Header** – jeder Menüpunkt ist ein Block der Header-Section: **„Seite“** verlinkt eine
  Seite der Website (Beschriftung optional, sonst der Navigations-Name der Seite), **„Link“** eine
  beliebige Adresse mit optionalem Icon. Hinzufügen, umbenennen, per Drag & Drop sortieren,
  ausblenden. Optional hängt „Zusätzlich alle Seiten automatisch anhängen“ noch fehlende Seiten an.
* **Theme** (oben rechts) – Farben, Schriften, Abstände, Hintergrundbild, Titel der Seite,
  Basis-Pfad, **Sprachen** und automatische Spracherkennung.
* **Seiten-Einstellungen** (Zahnrad neben dem Seiten-Menü) – Titel, Adresse, Navigation.
* **Mediathek** – bei jedem Bild-Feld auf „Auswählen“. Dateien per Drag & Drop hochladen.
* **Speichern** – `Strg+S` oder Button. Schreibt die Inhalte nach `content/` **und baut danach
  automatisch die fertige Seite in den Hauptordner**. Wird während eines Builds erneut gespeichert,
  baut das CMS danach noch einmal – die Seite ist also immer auf dem neuesten Stand.
* **Rückgängig/Wiederholen** – `Strg+Z` / `Strg+Y`.
* **Links in der Vorschau** folgen: `Strg` + Klick.
* **Build-Knopf** – zeigt den Status (*Baue …*, *Seite gebaut*, *Build-Fehler*). Ein Klick öffnet
  die Ausgabe des letzten Builds und erlaubt einen neuen Build ohne Änderungen.

---

## Ordnerstruktur

```
portfolio/
├─ src/                          ← ALLER lesbare Code
│  ├─ theme/                     ← HIER gestaltest du die Seite
│  │  ├─ sections/               ← eine Section = eine .jsx + eine .scss Datei
│  │  ├─ snippets/               ← Bausteine (Image, Button, Lightbox, LanguageSwitcher …)
│  │  ├─ hooks/                  ← wiederverwendbare React-Logik (Tilt, Einblenden …)
│  │  ├─ locales/                ← Übersetzungs-Keys: de.json, en.json
│  │  ├─ styles/                 ← _mixins.scss (überall verfügbar), base.scss
│  │  ├─ settings.schema.js      ← globale Theme-Einstellungen
│  │  └─ lib/                    ← Technik (Renderer, Registry, i18n, Helfer)
│  ├─ site/                      ← JavaScript der fertigen Seite
│  │  ├─ main.js                 ← Haupt-JS: importiert & startet die Features
│  │  ├─ features/               ← je Funktion eine Datei (Spracherkennung …)
│  │  ├─ lib/page-data.js        ← Seitendaten + Helfer für Features
│  │  ├─ hydrate.jsx             ← React an das HTML anhängen
│  │  ├─ entry-server.jsx        ← nur für den Build (Vorrendern)
│  │  └─ index.html              ← HTML-Vorlage jeder Seite
│  └─ cms/                       ← die Editor-App (React)
│
├─ assets/                       ← Bilder, Videos, Schriften (nur HIER, einmalig)
├─ content/                      ← deine Inhalte (schreibt das CMS)
│  ├─ settings.json              ← Website, Sprachen, Theme-Werte, Header & Footer
│  └─ pages/*.json               ← eine Datei pro Seite (index.json = Startseite)
├─ scripts/                      ← Werkzeuge: Build, Vorschau, lokale API, Generatoren
├─ index.html, 404.html          ← FERTIGE SEITE (generiert, nicht von Hand ändern) …
├─ sketches/, roddit/, en/ …     ← … eine Ordner je Seite bzw. Sprache (generiert)
├─ build/                        ← … minifiziertes JS/CSS (generiert)
├─ .site-files.json             ← Liste aller vom Build erzeugten Dateien
└─ legacy/                       ← alte Versionen (nur Referenz, nicht im Git)
```

Die fertige Seite wird **direkt in den Hauptordner** gebaut: `index.html`, `404.html`, ein Ordner
je Seite (`sketches/index.html` …), ein Ordner je weiterer Sprache (`en/…`) und `build/` mit dem
minifizierten JS/CSS. **Bilder und Videos werden nicht kopiert** – die Seiten verlinken direkt auf
`assets/`. So liegt jede Mediendatei nur einmal im Repo, und `src/` und die fertige Seite benutzen
dieselbe.

Der Build löscht nur Dateien, die er selbst erzeugt hat (Liste in `.site-files.json`, schreibt er
bei jedem Lauf neu). Neue Seiten aus dem CMS kommen automatisch dazu, gelöschte oder umbenannte
verschwinden beim nächsten Build. Deine Quellordner (`src/`, `assets/`, `content/` …) fasst er nie an;
Seiten dürfen deshalb auch nicht `src`, `assets`, `content`, `scripts`, `build`, `docs` … heißen.
Es läuft immer nur ein Build gleichzeitig, und geschrieben wird erst, wenn alle Seiten fertig
gerendert sind.

Die fertige Seite ist **statisches HTML + React**: Jede Seite ist vorgerendert (funktioniert auch
ohne JavaScript), danach übernimmt React die Interaktionen. Alle Pfade sind **relativ**
(`./build/…`, `../assets/…`) und das Script ist ein normales `<script defer>` – deshalb läuft die
Seite auf GitHub Pages, auf jedem Webserver **und per Doppelklick direkt von der Festplatte**
(dann hängt das Feature `local-file-links.js` an Ordner-Links `index.html` an).

---

## Mehrsprachigkeit (DE / EN)

Es gibt zwei Arten von Texten:

**1. Inhalte aus dem CMS** (Überschriften, Texte, Bildunterschriften …)
Alle Felder vom Typ `text`, `textarea` und `richtext` sind automatisch übersetzbar. Oben im CMS
die Sprache wählen und einfach tippen. Gespeichert wird:

```json
"heading": { "de": "Projekte", "en": "Projects" }
```

Ein einfacher String (`"heading": "Droggelbecher"`) gilt für alle Sprachen. Fehlt eine
Übersetzung, wird die Standardsprache gezeigt. In Sections musst du dafür **nichts** tun – sie
bekommen die Werte schon in der richtigen Sprache. Ein Feld soll nicht übersetzt werden?
Im Schema `translatable: false` setzen.

**2. Feste Texte im Code** (z.B. „Schließen“ in der Lightbox) – als **Übersetzungs-Keys** in
`src/theme/locales/de.json` und `en.json`:

```json
{ "gallery": { "zoom": "{{title}} vergrößern" } }
```

```jsx
import { t } from '../lib/i18n.js';
<button aria-label={t('gallery.zoom', { title: 'Noel' })}>…</button>
```

Auch im CMS kann ein Feld auf einen Key zeigen: `t:general.read_more`.

**URLs:** Die Standardsprache liegt im Hauptordner (`/`, `/sketches/`), jede weitere Sprache
darunter (`/en/`, `/en/sketches/`). `pageUrl()`, `resolveLink()` und `<Button link=…>` erzeugen
automatisch Links in der aktuellen Sprache. Der Build ergänzt `<html lang>`, `hreflang`-Links und
`og:locale`.

**Neue Sprache** (z.B. Französisch): Theme → Sprachen → `de, en, fr` eintragen,
`src/theme/locales/fr.json` als Kopie von `en.json` anlegen und übersetzen, im CMS auf `FR`
umschalten und die Inhalte übersetzen. In `src/site/features/data/timezone-languages.js` kannst du
Zeitzonen für die Standort-Erkennung ergänzen.

**Sprachumschalter:** Snippet `LanguageSwitcher`, im Header per Einstellung ein-/ausblendbar.

---

## Funktionen der Seite (Features)

Allgemeine Funktionen, die nicht zu einer bestimmten Section gehören, liegen jeweils in einer
eigenen Datei in `src/site/features/` und werden in `src/site/main.js` importiert und gestartet:

| Datei | Was sie macht |
| --- | --- |
| `js-enabled.js` | tauscht `no-js` → `js` auf `<html>` (für CSS) |
| `language-detection.js` | leitet Erstbesucher auf ihre Sprache um (Browser-Sprache und/oder Standort) |
| `language-preference.js` | merkt sich die Wahl im Sprachumschalter |
| `local-file-links.js` | hängt `index.html` an Ordner-Links an, wenn die Seite von der Festplatte geöffnet wird |

```js
// src/site/main.js (gekürzt)
import jsEnabled from './features/js-enabled.js';
import languageDetection from './features/language-detection.js';

const data = readPageData();
jsEnabled();
const redirecting = languageDetection(data);
if (!redirecting) hydrate(data);
```

**Neues Feature:** Datei in `src/site/features/` anlegen, eine Funktion exportieren
(`export default function meinFeature(data) { … }`), in `main.js` importieren und aufrufen.
`data` enthält `{ settings, page, pages, lang }`. Features laufen nur auf der fertigen Seite,
nicht in der CMS-Vorschau. Beim Build wird alles zu einer minifizierten Datei zusammengefasst.

**Spracherkennung** (Theme → Sprachen → „Automatische Spracherkennung“):
`Aus`, `Browser-Sprache`, `Standort (Zeitzone)` oder `Browser-Sprache, sonst Standort`.
Der „Standort“ wird über die Zeitzone des Geräts geschätzt. Eine echte IP-Geolocation würde
einen externen Dienst brauchen (die Seite hat keinen Server) und die IP der Besucher an Dritte
schicken – das wäre datenschutzrechtlich (DSGVO) heikel. Umgeleitet wird nur beim Betreten der
Seite über die Standardsprache, höchstens einmal pro Sitzung und nie gegen eine selbst gewählte
Sprache.

---

## Projekt: Roddit

Roddit ist ein fiktives Forum mit eigenen Posts (Seite `/roddit/`). Es dient dazu, **Web-Designs
vorzustellen**: Dieselben Inhalte erscheinen wahlweise in vier Skins, die Besucher über der App
umschalten können:

| Skin | Look |
| --- | --- |
| **Standard** | modernes Forum: hell, Karten, Abstimm-Spalte, Orange als Akzent |
| **PS3** | Konsolen-Menü: blauer Verlauf, fließende Lichtwellen, dünne Schrift, Uhr |
| **Basic 2** | Heimcomputer der 80er: Rahmen, blauer Bildschirm, Großbuchstaben, Zeilennummern, Cursor |
| **Win98** | 90er-Desktop: türkiser Hintergrund, 3D-Knöpfe, Titelleiste, Taskleiste mit Start und Uhr |

Funktionen:

* **Suche** oben in der App: durchsucht Titel, Text, Benutzername und Flair **aller** Posts –
  auch die, die noch nicht nachgeladen wurden – und zeigt nur die Treffer (Treffer im Titel
  markiert). Mehrere Wörter müssen alle vorkommen. `Esc` oder „Suche löschen“ setzt zurück.
* **Mitglieder / online:** werden für jeden Besucher beim ersten Besuch zufällig gewählt
  (Bereich im CMS einstellbar) und im Browser gespeichert – nach dem Neuladen bleiben sie gleich.
* **Skin-Wechsel** mit kurzer Überblendung (300 ms, ease-in).
* **Layout „Vollbild“** (Standard): Die App geht über die ganze Fensterbreite und füllt die Höhe
  unter dem Header; Überschrift und Skin-Auswahl stehen als schmale Leiste darüber. Alternativ
  „Im Rahmen“ (mit einstellbarer Höhe). Der Knopf ⛶ oben rechts in der App schaltet echtes
  Vollbild ein (wie F11, nur für Roddit) – `Esc` beendet es.
* Abstimmen (▲/▼), Merken, „Beitreten“ (nur im Browser gespeichert), Teilen (Link kopieren),
  Sortierung Hot/Neu/Top, zufällige Reihenfolge, Endlos-Scrollen (Posts werden in Paketen
  nachgeladen), Bilder in der Lightbox, Videos im eigenen Player.

**Posts bearbeiten:** Im CMS die Seite „Roddit“ öffnen. Jeder Post ist ein Block (Titel, Text,
Bild oder Video, Benutzername, Flair, Upvotes, Kommentare, Alter in Stunden). Titel, Text und
Flair sind übersetzbar. Bilder liegen in `assets/roddit/`.

**Dateien** – alles zu Roddit liegt zusammen:

```
src/theme/sections/roddit.jsx            Schema + App-Gerüst (Sortierung, Nachladen, …)
src/theme/sections/roddit.scss           Grundlayout für alle Skins
src/theme/sections/roddit/Post.jsx       ein Post
src/theme/sections/roddit/helpers.js     Zahlen/Zeit, Suche & Hervorhebung, Zufallszahlen, Speicher-Hooks, Uhr
src/theme/sections/roddit/skins.js       Liste der Skins
src/theme/sections/roddit/skins/*.scss   ein Skin = eine Datei
```

Dateien in Unterordnern von `sections/` werden **nicht** als eigene Section erkannt – so kann eine
große Section ihre Bausteine neben sich ablegen.

**Neuer Skin:** in `roddit/skins.js` eintragen, `roddit/skins/<name>.scss` anlegen (Vorlage:
`standard.scss` – dort werden nur die Variablen `--r-bg`, `--r-surface`, `--r-text`, `--r-accent` …
gesetzt) und die Datei oben in `roddit.jsx` importieren. Teile, die nur ein Skin braucht (Fensterleiste,
Taskleiste, Startbildschirm, Uhr), sind immer im HTML und werden per CSS ein- oder ausgeblendet.

> Hinweis: Die Bilder der Posts stammen aus dem alten Projekt und sind Internet-Fundstücke. Vor
> dem Veröffentlichen prüfen, ob du sie verwenden darfst, oder durch eigene Bilder ersetzen.

---

## Tutorial: Eigene Sections und Snippets erstellen

In diesem Tutorial baust du Schritt für Schritt die Section **„Zitate“** (Stimmen mit
Sternebewertung) und dafür ein wiederverwendbares Snippet **„Stars“**. Du brauchst dafür nur
HTML, CSS/SCSS und ein bisschen JavaScript – React-Wissen erklärt das Tutorial nebenbei.

**Begriffe vorab**

| Begriff | Was es ist | Wo |
| --- | --- | --- |
| **Section** | ein großer Baustein einer Seite (Hero, Galerie, …). Im CMS hinzufügbar. | `src/theme/sections/<name>.jsx` + `.scss` |
| **Block** | wiederholbares Element *innerhalb* einer Section (ein Bild, ein Zitat, …) | im Schema der Section |
| **Snippet** | kleiner Baustein, den Sections benutzen (Bild, Button, Sterne …). Nicht im CMS sichtbar. | `src/theme/snippets/<Name>.jsx` + `.scss` |
| **Schema** | Beschreibung der Felder, die das CMS anzeigt | `export const schema` in der Section |

Starte vorher das CMS mit `npm run dev`, damit du jede Änderung sofort siehst.

### Schritt 1 – Section-Gerüst anlegen

```powershell
npm run new:section -- zitate "Zitate"
```

Das erzeugt zwei Dateien:

```
src/theme/sections/zitate.jsx    ← Schema (Felder fürs CMS) + Komponente (das HTML)
src/theme/sections/zitate.scss   ← Styles
```

Der **Dateiname ist der Typ** der Section (`zitate`). Registrieren musst du nichts: Im CMS
unter **Section hinzufügen** taucht „Zitate“ sofort auf. Probier es aus – die Vorlage zeigt
schon eine Überschrift und zwei Einträge.

> Ohne Generator geht es genauso: Lege die zwei Dateien einfach selbst an.

### Schritt 2 – Das Schema: welche Felder zeigt das CMS?

Öffne `zitate.jsx`. Ganz oben steht das Schema. Ersetze es durch:

```jsx
export const schema = {
  name: 'Zitate',                       // Name im CMS
  icon: '❝',                            // Symbol in der Liste
  description: 'Stimmen und Zitate mit Bewertung',
  settings: [
    { type: 'text', id: 'heading', label: 'Überschrift', default: 'Das sagen andere' },
    {
      type: 'select',
      id: 'layout',
      label: 'Darstellung',
      default: 'grid',
      options: [
        { value: 'grid', label: 'Raster' },
        { value: 'list', label: 'Untereinander' },
      ],
    },
    { type: 'range', id: 'visible', label: 'Anfangs sichtbar', min: 1, max: 12, step: 1, default: 3 },
  ],
  blocks: [
    {
      type: 'quote',
      name: 'Zitat',
      settings: [
        { type: 'richtext', id: 'text', label: 'Zitat', default: 'Großartige Arbeit!' },
        { type: 'text', id: 'author', label: 'Name', default: 'Max Muster', translatable: false },
        { type: 'range', id: 'rating', label: 'Sterne', min: 0, max: 5, step: 1, default: 5 },
      ],
    },
  ],
  // Start-Inhalt, wenn die Section neu hinzugefügt wird: drei leere Zitate
  presets: [{ name: 'Zitate', blocks: [{ type: 'quote' }, { type: 'quote' }, { type: 'quote' }] }],
};
```

Jede Einstellung braucht `type`, `id` (Name des Werts im Code) und `label` (Beschriftung im CMS).
Alle Typen stehen unten in [Alle Feld-Typen](#alle-feld-typen). Speichern – im CMS erscheinen
rechts die neuen Felder, unter der Section kannst du Zitate hinzufügen.

**Übersetzen:** `text`, `textarea` und `richtext` sind automatisch DE/EN-fähig (oben im CMS die
Sprache umschalten). Namen übersetzt man nicht – deshalb `translatable: false` beim Autor.

### Schritt 3 – Die Komponente: das HTML

Darunter steht die Komponente. Sie ist eine Funktion, die HTML zurückgibt. Die Werte aus dem
CMS bekommst du als `settings` (Section) und `blocks` (Liste der Blocks) – **schon in der
richtigen Sprache**:

```jsx
export default function Zitate({ settings, blocks }) {
  return (
    <section className={`zitate zitate--${settings.layout} container`}>
      {settings.heading && <h2>{settings.heading}</h2>}

      <div className="zitate__list">
        {blocks.map((block) => (
          <figure key={block.id} className="zitate__item panel" {...block.attrs}>
            <RichText html={block.settings.text} as="blockquote" />
            <figcaption>— {block.settings.author}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
```

Was ist anders als normales HTML?

* `className` statt `class`.
* `{settings.heading}` setzt einen Wert ein; `{bedingung && <h2>…</h2>}` zeigt etwas nur, wenn
  es einen Wert gibt.
* `{blocks.map((block) => …)}` ist eine Schleife über alle Blocks. Das äußerste Element jedes
  Blocks braucht `key={block.id}` und `{...block.attrs}` (damit ein Klick in der Vorschau den
  Block auswählt).
* `RichText` ist ein Snippet für `richtext`-Felder (Absätze, Links). Oben in der Datei importieren:
  `import RichText from '../snippets/RichText.jsx';`
* `container` (Breite begrenzen) und `panel` (Milchglas-Box) sind globale Klassen des Themes.

### Schritt 4 – Styles

`zitate.scss` – alle Mixins (`@include mobile`, `tablet-and-up`, `glass`, …) und Theme-Variablen
(`var(--color-accent)`, …) sind automatisch verfügbar:

```scss
.zitate {
  &__list {
    display: grid;
    gap: 1rem;
  }

  &--grid &__list {
    @include tablet-and-up {
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    }
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin: 0;

    blockquote {
      margin: 0;
      font-size: 1.15rem;
      font-style: italic;
    }

    figcaption {
      font-family: var(--font-heading);
      color: var(--color-muted);
    }
  }
}
```

Die SCSS-Datei wird oben in der JSX-Datei importiert (`import './zitate.scss';` – macht der
Generator schon). Beim Speichern lädt die Vorschau sofort neu.

### Schritt 5 – Ein Snippet erstellen: Sterne

Die Bewertung wollen wir als ★★★★☆ zeigen – und das vielleicht später auch in anderen Sections.
Dafür ist ein **Snippet** da:

```powershell
npm run new:snippet -- Stars
```

Ersetze den Inhalt von `src/theme/snippets/Stars.jsx`:

```jsx
/**
 * Snippet: Stars
 * Zeigt eine Bewertung als Sterne an.
 *
 *   <Stars value={4} />          → ★★★★☆
 *   <Stars value={7} max={10} />
 */
import { t } from '../lib/i18n.js';
import './Stars.scss';

export default function Stars({ value = 0, max = 5 }) {
  if (!value) return null; // keine Bewertung → nichts anzeigen

  return (
    <span className="stars" role="img" aria-label={t('stars.label', { n: value, max })}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? 'is-on' : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}
```

Ein Snippet ist wie eine eigene HTML-Komponente: Was du ihm als Attribut gibst
(`<Stars value={4} />`), kommt als **Prop** an (`{ value = 0, max = 5 }` mit Standardwerten).

Und `src/theme/snippets/Stars.scss`:

```scss
.stars {
  display: inline-flex;
  gap: 2px;
  font-size: 1.2rem;
  line-height: 1;

  span {
    opacity: 0.25;
  }

  .is-on {
    opacity: 1;
    color: var(--color-accent);
  }
}
```

### Schritt 6 – Feste Texte übersetzen

Das Snippet benutzt `t('stars.label', …)` für die Beschriftung für Screenreader. Solche festen
Texte stehen als **Übersetzungs-Keys** in `src/theme/locales/`. Ergänze in `de.json`:

```json
"stars": { "label": "{{n}} von {{max}} Sternen" },
"quotes": { "show_all": "Alle {{n}} Zitate zeigen" }
```

und in `en.json`:

```json
"stars": { "label": "{{n}} out of {{max}} stars" },
"quotes": { "show_all": "Show all {{n}} quotes" }
```

(Auf das Komma zum vorherigen Eintrag achten.) `{{n}}` wird durch den Wert ersetzt, den du im
Code übergibst. Fehlt ein Key, steht im Text der Key selbst – so fallen Lücken sofort auf.

### Schritt 7 – Snippet benutzen und etwas Interaktion

Zurück in `zitate.jsx`. Wir zeigen die Sterne an und zeigen anfangs nur einige Zitate – mit einem
Knopf für den Rest. Für Dinge, die sich durch Klicks ändern, gibt es in React `useState`:

```jsx
import { useState } from 'react';
import RichText from '../snippets/RichText.jsx';
import Stars from '../snippets/Stars.jsx';
import { t } from '../lib/i18n.js';
import './zitate.scss';

// … schema wie oben …

export default function Zitate({ settings, blocks }) {
  // showAll = aktueller Wert, setShowAll = Funktion zum Ändern. Startwert: false
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? blocks : blocks.slice(0, settings.visible);

  return (
    <section className={`zitate zitate--${settings.layout} container`}>
      {settings.heading && <h2>{settings.heading}</h2>}

      <div className="zitate__list">
        {shown.map((block) => (
          <figure key={block.id} className="zitate__item panel" {...block.attrs}>
            <Stars value={block.settings.rating} />
            <RichText html={block.settings.text} as="blockquote" />
            <figcaption>— {block.settings.author}</figcaption>
          </figure>
        ))}
      </div>

      {blocks.length > shown.length && (
        <button className="zitate__more" onClick={() => setShowAll(true)}>
          {t('quotes.show_all', { n: blocks.length })}
        </button>
      )}
    </section>
  );
}
```

Ruft man `setShowAll(true)` auf, zeichnet React die Section mit dem neuen Wert neu – du musst
kein HTML von Hand ändern. Noch der Knopf ins SCSS (innerhalb von `.zitate { … }`):

```scss
  &__more {
    @include glass;
    margin-top: 1.5rem;
    padding: 0.6rem 1.4rem;
    border-radius: 999px;
    font-family: var(--font-heading);
  }
```

### Schritt 8 – Testen und veröffentlichen

1. Im CMS „Zitate“ hinzufügen, vier Zitate anlegen, „Anfangs sichtbar“ auf 3 stellen → der Knopf
   „Alle 4 Zitate zeigen“ erscheint.
2. Oben auf **EN** umschalten, Zitate übersetzen; der Knopf heißt jetzt „Show all 4 quotes“.
3. In der Vorschau auf Handy/Tablet umschalten.
4. **Speichern** – das CMS baut die Seite automatisch (in den Hauptordner). Mit `npm run preview` kannst du
   sie wie online ansehen.

### Regeln, die du kennen solltest

* **`window` und `document` nur in `useEffect`.** Die Seite wird beim Build auf dem Computer
  vorgerendert, dort gibt es kein Browser-Fenster:

  ```jsx
  import { useEffect } from 'react';

  useEffect(() => {
    // läuft erst im Browser, nach dem Anzeigen
    const onScroll = () => { /* … */ };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll); // aufräumen
  }, []);
  ```

* **Nichts Zufälliges oder Zeitabhängiges direkt im HTML** (Zufallszahlen, aktuelle Uhrzeit,
  `localStorage`): erst in `useEffect` setzen, sonst passt das vorgerenderte HTML nicht zum Browser.
  Beispiele: `useStoredState` und `useClock` in `sections/roddit/helpers.js`.
* **Schema = reines JSON** (keine Funktionen darin), es wird an das CMS geschickt.
* **Bilder** immer mit `<Image src={settings.bild} />` ausgeben, **Links** mit `<Button link=…>`
  oder `resolveLink()` – dann stimmen Basis-Pfad und Sprache automatisch.
* **Große Sections** dürfen Hilfsdateien in einem Unterordner ablegen
  (`sections/zitate/…`) – Unterordner werden nicht als eigene Section erkannt (siehe Roddit).
* **Fehler?** Die Vorschau zeigt einen roten Kasten mit der Meldung, der Rest der Seite läuft
  weiter. Weitere Hilfe unter [Fehlersuche](#fehlersuche).

### Allgemeine Seitenfunktionen statt Section?

Funktionen ohne eigenes Aussehen (z.B. Spracherkennung, Tracking-Hinweis, Tastenkürzel)
gehören nicht in eine Section, sondern als eigene Datei nach `src/site/features/` – siehe
[Funktionen der Seite](#funktionen-der-seite-features).

---

## Nachschlagen: Sections, Blocks und Felder


### JSX in 60 Sekunden (für HTML/JS-Kenner)

| HTML | JSX |
| --- | --- |
| `class="x"` | `className="x"` |
| `style="color: red"` | `style={{ color: 'red' }}` |
| `<img src="a.png">` | `<img src="a.png" />` (Tags immer schließen) |
| Text einsetzen | `{settings.heading}` |
| nur wenn vorhanden | `{settings.heading && <h2>{settings.heading}</h2>}` |
| Schleife | `{blocks.map((b) => <div key={b.id}>…</div>)}` |
| `onclick="…"` | `onClick={() => …}` |

### Blocks (wiederholbare Elemente)

```js
export const schema = {
  name: 'Team',
  blocks: [
    {
      type: 'person',
      name: 'Person',
      settings: [
        { type: 'image', id: 'photo', label: 'Foto' },
        { type: 'text', id: 'name', label: 'Name' },
      ],
    },
  ],
  presets: [{ name: 'Team', blocks: [{ type: 'person' }, { type: 'person' }] }], // Start-Blocks
};

export default function Team({ blocks }) {
  return blocks.map((block) => (
    // {...block.attrs} sorgt dafür, dass ein Klick in der Vorschau den Block auswählt
    <div key={block.id} {...block.attrs}>{block.settings.name}</div>
  ));
}
```

### Alle Feld-Typen

| `type` | Ergebnis im CMS | Wert |
| --- | --- | --- |
| `text` | Eingabefeld (übersetzbar) | String oder `{de, en}` |
| `textarea` | mehrzeilig (übersetzbar) | String oder `{de, en}` |
| `richtext` | mehrzeilig, Leerzeile = Absatz, HTML erlaubt → mit `<RichText>` ausgeben (übersetzbar) | String oder `{de, en}` |
| `number` | Zahl | Number |
| `range` | Schieberegler (`min`, `max`, `step`, `unit`) | Number |
| `checkbox` | Schalter | Boolean |
| `select` | Dropdown (`options: [{ value, label }]`) | String |
| `radio` | Umschalter-Buttons (`options`) | String |
| `color` | Farbwähler | `#rrggbb` |
| `image` | Mediathek (Bild) → mit `<Image src=…>` ausgeben | `/assets/…` |
| `video` | Mediathek (Video) oder URL | `/assets/…` oder URL |
| `link` | Seite wählen oder URL → mit `resolveLink()` / `<Button link=…>` | `page:handle` / URL / `#anker` |
| `page` | Seite wählen | Handle |
| `url` | URL-Feld | String |
| `header` | Zwischenüberschrift (`content`) | – |
| `paragraph` | Hinweistext (`content`) | – |

Optionale Angaben je Feld: `default`, `info` (Hilfetext), `placeholder`, `translatable`.

Optionale Angaben im Schema: `icon`, `description`, `groups` (`['page']` Standard, oder
`['header']`/`['footer']`), `limit` (max. Anzahl pro Seite), `max_blocks`, `presets`.

---

## Snippets

Snippets sind kleine Bausteine, die du in Sections importierst:

| Snippet | Zweck |
| --- | --- |
| `Image` | Bild aus der Mediathek, kümmert sich um den Basis-Pfad + Platzhalter im Editor |
| `Button` | Link als Button (`style="primary" \| "secondary" \| "outline"`) |
| `RichText` | Text aus `richtext`-Feldern ausgeben |
| `TiltLayers` | zwei Bildebenen mit 3D-Tilt/Parallax (Effekt der alten Startseite) |
| `Lightbox` | Vollbild-Galerie mit Pfeilen, Tastatur, Wischen, Thumbnails |
| `VideoPlayer` | eigener Video-Player |
| `Icon` | SVG-Icons (u.a. die kantigen Chevrons der alten Seite) |
| `LanguageSwitcher` | Links auf die aktuelle Seite in den anderen Sprachen |

```jsx
import Button from '../snippets/Button.jsx';
<Button link={settings.link} style="outline">Mehr</Button>
```

Neues Snippet: `npm run new:snippet -- Badge`.

Hilfsfunktionen aus `src/theme/lib/helpers.js`: `asset(pfad)`, `resolveLink(wert)`, `pageUrl(handle, sprache?)`, `cx(...klassen)`.
Aus `src/theme/lib/i18n.js`: `t(key, vars)`, `localize(wert)`, `getLanguage()`.
Globale Infos (alle Seiten, aktuelle Seite, Editor-Modus) bekommst du mit
`const { pages, page, site, theme, lang, languages, editor } = useSite();` aus `src/theme/lib/site-context.js`.

---

## Styles

* Jede `.scss`-Datei unter `src/theme/` bekommt automatisch die Mixins aus `src/theme/styles/_mixins.scss`:
  `@include mobile`, `tablet-and-up`, `below-desktop`, `desktop`, `container`, `glass`,
  `clickable`, `legacy-hover`, `heading-font`, `visually-hidden`.
* Theme-Einstellungen mit `cssVar` landen als CSS-Variablen auf `:root`, z.B.
  `var(--color-accent)`, `var(--radius)`, `var(--font-heading)`, `var(--max-width)`.
* **Bilder nie als CSS-Variable** (`url()` in Variablen wird relativ zu `build/style.css` aufgelöst →
  auf der Startseite kaputt). Bild-Settings bekommen stattdessen `cssSelector` + `cssProperty`,
  z.B. `{ type: 'image', id: 'background_image', cssSelector: '.site', cssProperty: 'background-image' }`.
* `<html>` hat `no-js` bzw. `js` – z.B. `.js .x { … }` nur mit JavaScript.
* Globale Klassen: `.container`, `.panel` (Milchglas), `.section-heading`, `.eyebrow`, `.text-muted`, `.rte`.
* Neue globale Theme-Einstellung? In `src/theme/settings.schema.js` eintragen – erscheint sofort im
  CMS unter „Theme“.

---

## Veröffentlichen auf GitHub Pages

GitHub Pages liefert die Seite direkt aus dem **Hauptordner** des Repos aus:

1. Einmalig auf GitHub: *Settings → Pages → Build and deployment → Source: „Deploy from a branch“*,
   Branch **`main`**, Ordner **`/ (root)`** → *Save*.
2. Im CMS **Speichern** (baut automatisch).
3. Alles committen (inkl. der gebauten Dateien, `build/` und `.site-files.json`) und auf `main`
   pushen. Nach 1–2 Minuten ist die Seite unter `https://<name>.github.io/` online.

Vorher ansehen: `npm run preview` (wie online) oder `index.html` im Projektordner doppelklicken.

> Weil der ganze Hauptordner veröffentlicht wird, sind auch `src/`, `content/` usw. unter der
> Adresse abrufbar – das Repo ist ohnehin öffentlich. `.nojekyll` sorgt dafür, dass GitHub die
> Dateien unverändert ausliefert.

**Basis-Pfad:** Wegen der relativen Pfade funktioniert die Seite in jedem Ordner. Der Basis-Pfad
(*Theme → Allgemein*) wird nur noch für die `404.html` und die `hreflang`-Links gebraucht: `/` für
`https://<name>.github.io/`, `/<repo>/` für ein Projekt-Repo. Unter *Adresse der Website* die
volle URL eintragen, damit die `hreflang`-Links vollständig sind.

Was der Build macht: Vite baut `src/site/main.js` samt Features, Sections und SCSS zu
minifiziertem JS/CSS, danach wird jede Seite in jeder Sprache mit React zu HTML **vorgerendert**.
Die Seite funktioniert also auch ohne JavaScript; React übernimmt danach nur die Interaktionen.

---

## Woher das Design kommt

Die neue Seite ist eine modernisierte Version der letzten funktionierenden Legacy-Seite
(`legacy/Portfolio/Wesite`) und des späteren Webpack-Versuchs (`legacy/sanaxo.github.io`):

| Legacy | Neu |
| --- | --- |
| AERIAL-Schrift für Titel, Nova Square für Text | Theme-Schriften (umstellbar) |
| Hintergrundbild „BG layer 0/1“, fixiert | Theme-Hintergrundbild + Hero-Ebenen |
| halbtransparente weiße Boxen, 2–5 px schwarzer Rand | Milchglas-Panels (`@include glass`) |
| Startseiten-Karten mit `layer0`/`layer1`, 3D-Tilt per Maus/Gyroskop | Section **Projekt-Karten** + Snippet `TiltLayers` |
| Hover: Sättigung + Text-Schatten | Mixin `legacy-hover` |
| Unterstrich-Animation im Menü | Mixin `clickable` |
| Bild-Modal mit Slider (newstart) / Swiper | Snippet `Lightbox`, Section **Galerie** |
| Parallax-Demo, YouTube-Player-Nachbau | Sections **Parallax-Showcase**, **Video-Galerie** |
| Doom-Fire | Section **Feuer-Banner** |
| Roddit (unfertig, Handlebars + Endlos-Scroll) | Section **Roddit** mit 4 Skins |
| Handlebars-Partials + JSON pro Seite | Sections + `content/pages/*.json` |

Die Videos der JavaScript-Seite sind (wie früher) per URL von `sanaxo.github.io` eingebunden;
sie sind zu groß für das Repo. Eigene Videos können über die Mediathek hochgeladen werden.

---

## Fehlersuche

* **Section zeigt einen roten Fehlerkasten in der Vorschau** – die Fehlermeldung steht im Kasten;
  die restliche Seite läuft weiter.
* **„Unbekannte Section“** – zu einem `type` in `content/` fehlt die Datei `src/theme/sections/<type>.jsx`.
* **Online fehlen Seiten oder Bilder** – Pages-Quelle muss `main` + `/ (root)` sein; nach dem Speichern
  im CMS alle Dateien committen (auch `build/`, die Seiten-Ordner und `.site-files.json`).
* **„Die Seite … heißt wie ein reservierter Ordner“** – die Seite im CMS umbenennen (Adresse).
* **„Es läuft bereits ein Build“** – kurz warten; CMS und `npm run build` laufen nie gleichzeitig.
* **Ein Key wie `gallery.zoom` steht im Text** – der Key fehlt in `src/theme/locales/<sprache>.json`.
* **Seite springt beim Testen immer auf EN/DE** – gespeicherte Sprachwahl im Browser:
  `localStorage.removeItem('portfolio.language')` in der Browser-Konsole.
* **Section erscheint nicht in „Section hinzufügen“** – exportiert die Datei `export const schema`
  und `export default function …`? Liegt sie direkt in `src/theme/sections/`?
* **Projekt-Wissensgraph** – `graphify-out/` enthält einen mit graphify erzeugten Graphen des
  Codes (siehe AGENTS.md).
