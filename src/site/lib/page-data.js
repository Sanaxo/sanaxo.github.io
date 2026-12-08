/**
 * Daten der aktuellen Seite lesen + kleine Helfer für Features.
 *
 * Der Build schreibt in jede HTML-Datei:
 *   <script id="__PORTFOLIO_DATA__" type="application/json">{ settings, page, pages, lang }</script>
 */
import { languageConfig, setLanguageState } from '../../theme/lib/i18n.js';
import { pageUrl, setRoot } from '../../theme/lib/helpers.js';

export function readPageData() {
  const el = document.getElementById('__PORTFOLIO_DATA__');
  const data = el ? JSON.parse(el.textContent) : { settings: {}, page: {}, pages: [], lang: 'de' };
  // Sprache & Pfade sofort festlegen, damit pageUrl() & t() schon vor React stimmen
  const { languages, defaultLang } = languageConfig(data.settings?.site);
  setLanguageState({ lang: data.lang, languages, defaultLang });
  setRoot(data.root);
  return data;
}

/** Wird die Seite direkt von der Festplatte geöffnet (Doppelklick auf die HTML-Datei)? */
export const isLocalFile = () => window.location.protocol === 'file:';

/**
 * Ordner-Links ("sketches/") funktionieren auf einem Webserver, von der Festplatte
 * aber nicht – dort muss "index.html" dahinter. Diese Funktion ergänzt das bei Bedarf.
 */
export function navigableUrl(url) {
  if (!isLocalFile()) return url;
  const absolute = new URL(url, window.location.href);
  if (absolute.protocol === 'file:' && absolute.pathname.endsWith('/')) absolute.pathname += 'index.html';
  return absolute.href;
}

/** { languages: ['de','en'], defaultLang: 'de', detection: 'browser' } */
export function getLanguageConfig(data) {
  return languageConfig(data.settings?.site);
}

/** URL der aktuellen Seite in einer anderen Sprache. */
export function urlForLanguage(data, lang) {
  const handle = data.page?.handle === '404' ? 'index' : data.page?.handle;
  return navigableUrl(pageUrl(handle, lang));
}

/** localStorage kann im privaten Modus Fehler werfen – deshalb abgesichert. */
export const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* egal */
    }
  },
};

export const LANGUAGE_STORAGE_KEY = 'portfolio.language';
