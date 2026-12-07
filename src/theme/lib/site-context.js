import { createContext, useContext } from 'react';

/**
 * Globale Infos, die jede Section/jedes Snippet per useSite() lesen kann:
 *   { site, theme, page, pages, lang, languages, defaultLang, editor }
 *   (Titel & Texte sind schon in der aktuellen Sprache)
 *
 *   const { pages, lang, editor } = useSite();
 */
export const SiteContext = createContext({
  site: {},
  theme: {},
  page: {},
  pages: [],
  lang: 'de',
  languages: ['de'],
  defaultLang: 'de',
  editor: false,
});

export const useSite = () => useContext(SiteContext);
