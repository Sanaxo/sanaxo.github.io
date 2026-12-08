import { createContext, useContext } from 'react';
import { languageConfig, localize } from '../theme/lib/i18n.js';

/**
 * { state, dispatch, save, dirty, toast, build, runBuild, quit } – in jeder CMS-Komponente per useEditor()
 *   build    = { status: 'idle'|'running'|'ok'|'error', log, finishedAt }
 *   runBuild = Seite (im Hauptordner) bauen (save() macht das automatisch)
 *   quit     = CMS beenden ({ saveFirst: true } speichert & baut vorher)
 */
export const EditorContext = createContext(null);
export const useEditor = () => useContext(EditorContext);

/**
 * Sprache, die gerade im CMS bearbeitet wird.
 *   const { lang, languages, defaultLang, L } = useLang();
 *   L(page.title)  → Titel in der Bearbeitungssprache (mit Fallback)
 */
export function useLang() {
  const { state } = useEditor();
  const { languages, defaultLang } = languageConfig(state.content.settings.site);
  const lang = languages.includes(state.ui.lang) ? state.ui.lang : defaultLang;
  const L = (value) => {
    const v = localize(value, lang, defaultLang);
    return typeof v === 'string' ? v : '';
  };
  return { lang, languages, defaultLang, L };
}

/** Kurzform: Änderung am Inhalt durchführen */
export function useEdit() {
  const { dispatch } = useEditor();
  return (fn, key) => dispatch({ type: 'EDIT', fn, key });
}
