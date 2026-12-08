/**
 * ============================================================================
 *  Haupt-JavaScript der fertigen Portfolio-Seite
 * ============================================================================
 *
 * Diese Datei macht absichtlich fast nichts selbst – sie importiert nur die
 * einzelnen Funktionen ("Features") und startet sie der Reihe nach.
 * Jedes Feature liegt in einer eigenen Datei in ./features/.
 *
 * Neues Feature hinzufügen:
 *   1. Datei anlegen, z.B. ./features/mein-feature.js
 *        export default function meinFeature(data) { … }
 *   2. Hier importieren und unten in der Liste aufrufen.
 *
 * Beim Build (npm run build) wird alles zu EINER kleinen, minifizierten
 * Datei in docs/build/ zusammengefasst – zum Bearbeiten bleibt alles getrennt.
 *
 * `data` enthält alles über die aktuelle Seite:
 *   { settings, page, pages, lang }   (siehe ./lib/page-data.js)
 */
import { readPageData } from './lib/page-data.js';
import hydrate from './hydrate.jsx';

import jsEnabled from './features/js-enabled.js';
import languageDetection from './features/language-detection.js';
import languagePreference from './features/language-preference.js';
import localFileLinks from './features/local-file-links.js';

const data = readPageData();

jsEnabled();
localFileLinks(); // Seite direkt von der Festplatte geöffnet? → Links reparieren

// Leitet ggf. auf die passende Sprache um → dann muss der Rest nicht mehr laufen
const redirecting = languageDetection(data);

if (!redirecting) {
  hydrate(data); // React übernimmt das vorgerenderte HTML (Lightbox, Tilt, Menü, …)
  languagePreference(data);
}
