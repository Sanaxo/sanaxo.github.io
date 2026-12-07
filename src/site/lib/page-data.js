/**
 * Daten der aktuellen Seite lesen + kleine Helfer für Features.
 *
 * Der Build schreibt in jede HTML-Datei:
 *   <script id="__PORTFOLIO_DATA__" type="application/json">{ settings, page, pages, lang }</script>
 */
import { languageConfig, setLanguageState } from '../../theme/lib/i18n.js';
import { pageUrl } from '../../theme/lib/helpers.js';

export function readPageData() {
  const el = document.getElementById('__PORTFOLIO_DATA__');
  const data = el ? JSON.parse(el.textContent) : { settings: {}, page: {}, pages: [], lang: 'de' };
  // Sprache sofort festlegen, damit pageUrl() & t() schon vor React stimmen
  const { languages, defaultLang } = languageConfig(data.settings?.site);
  setLanguageState({ lang: data.lang, languages, defaultLang });
  return data;
}

/** { languages: ['de','en'], defaultLang: 'de', detection: 'browser' } */
export function getLanguageConfig(data) {
  return languageConfig(data.settings?.site);
}

/** URL der aktuellen Seite in einer anderen Sprache. */
export function urlForLanguage(data, lang) {
  const handle = data.page?.handle === '404' ? 'index' : data.page?.handle;
  return pageUrl(handle, lang);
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
