/**
 * Kleine Helfer, die überall im Theme (Sections & Snippets) benutzt werden können.
 *
 *   import { asset, resolveLink, cx } from '@theme/lib/helpers.js';
 */
import { getLanguage, getDefaultLanguage } from './i18n.js';

/**
 * Weg von der aktuellen Seite zum Hauptordner der Website.
 *
 *   "/"       im CMS / Dev-Server
 *   "./"      auf der Startseite (docs/index.html)
 *   "../"     eine Ebene tiefer (docs/sketches/index.html, docs/en/index.html)
 *   "../../"  zwei Ebenen tiefer (docs/en/sketches/index.html)
 *
 * Weil alle Links und Bilder RELATIV sind, funktioniert die gebaute Seite überall:
 * auf GitHub Pages, in einem Unterordner und sogar per Doppelklick von der Festplatte.
 * Gesetzt wird der Wert von Site.jsx (aus den Seitendaten des Builds).
 */
let root = '/';

export function setRoot(value) {
  root = value || '/';
}

export const getRoot = () => root;

const isExternal = (value) => /^([a-z]+:)?\/\//i.test(value) || /^(data|mailto|tel|blob):/i.test(value);

/**
 * Macht aus einem Medienpfad ("/assets/bild.png") eine URL, die auch unter
 * einem Unterordner auf GitHub Pages funktioniert.
 */
export function asset(path) {
  if (!path) return '';
  if (isExternal(path)) return path;
  return root + String(path).replace(/^\//, '');
}

/**
 * URL einer Seite anhand ihres Handles ("index" → Startseite).
 * Die Standardsprache liegt im Hauptordner, alle anderen unter /<sprache>/:
 *   pageUrl('sketches')        → "/sketches/"     (aktuelle Sprache = de)
 *   pageUrl('sketches', 'en')  → "/en/sketches/"
 */
export function pageUrl(handle, lang = getLanguage()) {
  const prefix = lang && lang !== getDefaultLanguage() ? `${lang}/` : '';
  const page = !handle || handle === 'index' ? '' : `${handle}/`;
  return `${root}${prefix}${page}`;
}

/**
 * Löst einen Wert vom Setting-Typ "link" auf (in der aktuellen Sprache).
 *   "page:sketches"        → "/sketches/" bzw. "/en/sketches/"
 *   "https://github.com"   → unverändert
 *   "/assets/datei.pdf"     → mit Basis-Pfad
 */
export function resolveLink(value) {
  if (!value) return '';
  if (value.startsWith('page:')) return pageUrl(value.slice(5));
  if (value.startsWith('#')) return value;
  return asset(value);
}

/** Ist der Link extern (→ target="_blank" sinnvoll)? */
export function isExternalLink(value) {
  return !!value && !value.startsWith('page:') && isExternal(value);
}

/** Klassen zusammenbauen: cx('a', cond && 'b') → "a b" */
export function cx(...classes) {
  return classes.flat().filter(Boolean).join(' ');
}

/** Eindeutige, kurze ID (für Sections & Blocks). */
export function uid(prefix = '') {
  return prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
}
