/**
 * Mehrsprachigkeit (DE / EN / …)
 *
 * Es gibt zwei Arten von Texten:
 *
 * 1) FESTE TEXTE im Theme-Code (z.B. "Schließen" in der Lightbox)
 *    → stehen als Übersetzungs-Keys in src/theme/locales/<sprache>.json
 *    → im Code:   import { t } from '../lib/i18n.js';
 *                 t('general.close')                    → "Schließen" / "Close"
 *                 t('gallery.zoom', { title: 'Noel' })  → "Noel vergrößern"
 *
 * 2) INHALTE aus dem CMS (Überschriften, Texte, …)
 *    → Felder vom Typ text / textarea / richtext sind automatisch übersetzbar.
 *      Gespeichert wird entweder ein einfacher String (gilt für alle Sprachen)
 *      oder ein Objekt: { "de": "Hallo", "en": "Hello" }
 *    → Ein Inhalt darf auch auf einen Key zeigen:  "t:general.read_more"
 *    → Sections bekommen die Werte schon in der richtigen Sprache – dort
 *      musst du nichts beachten.
 *
 * Diese Datei darf KEIN CSS importieren (wird auch vom CMS benutzt).
 */

const modules = import.meta.glob('../locales/*.json', { eager: true });

/** Alle Übersetzungsdateien: { de: {...}, en: {...} } */
export const locales = {};
for (const [path, mod] of Object.entries(modules)) {
  locales[path.split('/').pop().replace(/\.json$/, '')] = mod.default || mod;
}

// ---------------------------------------------------------------------------
//  Aktuelle Sprache (wird von Site.jsx bei jedem Rendern gesetzt)
// ---------------------------------------------------------------------------
const state = { lang: 'de', defaultLang: 'de', languages: ['de'] };

export function setLanguageState({ lang, defaultLang, languages }) {
  state.defaultLang = defaultLang || 'de';
  state.languages = languages?.length ? languages : [state.defaultLang];
  state.lang = lang && state.languages.includes(lang) ? lang : state.defaultLang;
}

export const getLanguage = () => state.lang;
export const getDefaultLanguage = () => state.defaultLang;
export const getLanguages = () => state.languages;

/** Sprach-Einstellungen aus content/settings.json → site lesen (mit Standardwerten). */
export function languageConfig(site = {}) {
  const languages = Array.isArray(site.languages) && site.languages.length ? site.languages : ['de'];
  const defaultLang = languages.includes(site.defaultLanguage) ? site.defaultLanguage : languages[0];
  return { languages, defaultLang, detection: site.languageDetection || 'off' };
}

// ---------------------------------------------------------------------------
//  Feste Texte: t('key')
// ---------------------------------------------------------------------------
const lookup = (dict, key) => key.split('.').reduce((obj, part) => (obj == null ? obj : obj[part]), dict);

/**
 * Übersetzt einen Key. Fehlt er in der aktuellen Sprache, wird die
 * Standardsprache benutzt, sonst der Key selbst angezeigt.
 */
export function t(key, vars = {}, lang = state.lang) {
  let text = lookup(locales[lang], key);
  if (typeof text !== 'string') text = lookup(locales[state.defaultLang], key);
  if (typeof text !== 'string') return key;
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name) => (vars[name] ?? '').toString());
}

// ---------------------------------------------------------------------------
//  Inhalte: localize(wert)
// ---------------------------------------------------------------------------
export const isTranslationObject = (value) =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** Wert in der gewünschten Sprache holen ("Hallo" | {de,en} | "t:key"). */
export function localize(value, lang = state.lang, defaultLang = state.defaultLang) {
  if (isTranslationObject(value)) {
    const own = value[lang];
    if (own !== undefined && own !== '') return localize(own, lang, defaultLang);
    const fallback = value[defaultLang];
    if (fallback !== undefined && fallback !== '') return localize(fallback, lang, defaultLang);
    const first = Object.values(value).find((v) => v !== '' && v != null);
    return first === undefined ? '' : localize(first, lang, defaultLang);
  }
  if (typeof value === 'string' && value.startsWith('t:')) return t(value.slice(2), {}, lang);
  return value;
}

/** Welche Setting-Typen sind übersetzbar? Im Schema mit `translatable: false/true` änderbar. */
export function isTranslatable(setting) {
  if (setting.translatable !== undefined) return setting.translatable;
  return ['text', 'textarea', 'richtext'].includes(setting.type);
}

/** Alle übersetzbaren Settings einer Section/eines Blocks in eine Sprache bringen. */
export function localizeSettings(schemaSettings = [], values = {}, lang = state.lang) {
  const out = { ...values };
  for (const setting of schemaSettings) {
    if (setting.id && isTranslatable(setting)) out[setting.id] = localize(values[setting.id], lang);
  }
  return out;
}

/** Nur fürs CMS: den Wert einer Sprache setzen, ohne die anderen zu verlieren. */
export function setLocalized(current, lang, value, defaultLang) {
  if (!isTranslationObject(current)) {
    if (lang === defaultLang) return value; // nur eine Sprache benutzt → einfacher String
    current = { [defaultLang]: current ?? '' };
  }
  return { ...current, [lang]: value };
}

/** Nur fürs CMS: Rohwert einer Sprache (ohne Fallback) */
export function getLocalizedRaw(current, lang, defaultLang) {
  if (isTranslationObject(current)) return current[lang] ?? '';
  return lang === defaultLang ? current ?? '' : '';
}
