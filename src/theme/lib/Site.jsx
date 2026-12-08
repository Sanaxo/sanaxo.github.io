/**
 * Rendert eine komplette Seite: Header-Sections, Seiten-Sections, Footer-Sections.
 * Wird von drei Stellen benutzt:
 *   - site/entry-server.jsx  (statischer Build → HTML)
 *   - site/entry-client.jsx  (Hydration im Browser)
 *   - cms/preview/preview.jsx (Live-Vorschau im CMS)
 *
 * Normalerweise musst du diese Datei NICHT anfassen.
 */
import { Component } from 'react';
import { sections as registry } from './registry.js';
import { defaultsFor } from './schema.js';
import { SiteContext } from './site-context.js';
import { setLanguageState, languageConfig, localize, localizeSettings } from './i18n.js';
import { asset, cx, setRoot } from './helpers.js';
import themeSchema from '../settings.schema.js';
import useRevealSections from '../hooks/useRevealSections.js';
import '../styles/base.scss';

/** Theme-Werte (Defaults + gespeicherte Werte) */
export function resolveTheme(values = {}) {
  const all = themeSchema.flatMap((group) => group.settings);
  return { ...defaultsFor(all), ...values };
}

/** Theme-Einstellungen mit cssVar → <style>:root{...}</style>, Bilder als direkte Regeln */
function ThemeStyle({ theme }) {
  const vars = [];
  const rules = [];
  for (const group of themeSchema) {
    for (const setting of group.settings) {
      // Bilder NICHT als CSS-Variable: relative url() in Variablen löst der Browser
      // relativ zur CSS-Datei auf, die var() benutzt (build/style.css) – nicht zur Seite.
      // Deshalb als direkte Regel hier im <style> der Seite (cssSelector + cssProperty).
      if (setting.type === 'image' && setting.cssSelector) {
        const value = theme[setting.id] ? `url("${asset(theme[setting.id])}")` : 'none';
        rules.push(`${setting.cssSelector}{${setting.cssProperty}:${value};}`);
        continue;
      }
      if (!setting.cssVar) continue;
      let value = theme[setting.id];
      if (value === undefined || value === '') {
        if (setting.type === 'image') value = 'none';
        else continue;
      } else if (setting.type === 'image') value = `url("${asset(value)}")`;
      else if (setting.cssUnit ?? setting.unit) value = `${value}${setting.cssUnit ?? setting.unit}`;
      vars.push(`${setting.cssVar}:${value};`);
    }
  }
  const fonts = `
@font-face{font-family:'Aerial';src:url("${asset('/assets/fonts/aerial.ttf')}") format('truetype');font-display:swap;}
@font-face{font-family:'NovaSquare';src:url("${asset('/assets/fonts/novasquare.ttf')}") format('truetype');font-display:swap;}`;
  return <style dangerouslySetInnerHTML={{ __html: `${fonts}\n:root{${vars.join('')}}\n${rules.join('')}` }} />;
}

/** Fängt Fehler einer einzelnen Section ab, damit nicht die ganze Seite kaputt geht. */
class SectionErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    if (!this.props.editor) return null;
    return (
      <div className="pb-section-error">
        <strong>Fehler in Section „{this.props.type}“</strong>
        <pre>{String(this.state.error?.message || this.state.error)}</pre>
      </div>
    );
  }
}

/** Eine einzelne Section-Instanz rendern. */
export function SectionRenderer({ section, group, editor, lang }) {
  const entry = registry[section.type];
  if (!entry) {
    return editor ? (
      <div className="pb-section-error" data-section-id={section.id} data-section-group={group}>
        <strong>Unbekannte Section „{section.type}“</strong>
        <p>Es gibt keine Datei src/theme/sections/{section.type}.jsx</p>
      </div>
    ) : null;
  }
  const { component: SectionComponent, schema } = entry;
  // Defaults + gespeicherte Werte, übersetzbare Felder in der aktuellen Sprache
  const settings = localizeSettings(schema.settings, { ...defaultsFor(schema.settings), ...section.settings }, lang);
  const blocks = (section.blocks || [])
    .filter((block) => !block.disabled)
    .map((block) => {
      const blockSchema = schema.blocks.find((b) => b.type === block.type);
      return {
        ...block,
        settings: localizeSettings(blockSchema?.settings, { ...defaultsFor(blockSchema?.settings), ...block.settings }, lang),
        attrs: { 'data-block-id': block.id },
      };
    });

  return (
    <div
      className={cx('page-section',`section-${section.type}`)}
      id={section.anchor || `section-${section.id}`}
      data-section-id={section.id}
      data-section-type={section.type}
      data-section-group={group}
    >
      <SectionErrorBoundary type={section.type} editor={editor} resetKey={lang + JSON.stringify(section)}>
        <SectionComponent section={section} settings={settings} blocks={blocks} />
      </SectionErrorBoundary>
    </div>
  );
}

function SectionGroup({ list = [], group, editor, lang, as: Tag = 'div' }) {
  const visible = list.filter((s) => !s.disabled);
  if (!visible.length && !editor) return null;
  return (
    <Tag className={`section-group section-group--${group}`} data-group={group}>
      {visible.map((section) => (
        <SectionRenderer key={section.id} section={section} group={group} editor={editor} lang={lang} />
      ))}
    </Tag>
  );
}

/**
 * @param {object} props
 * @param {object} props.settings  Inhalt von content/settings.json
 * @param {object} props.page      Inhalt von content/pages/<handle>.json (+ handle)
 * @param {Array}  props.pages     Liste aller Seiten (für Navigation)
 * @param {string} props.lang      Sprache, in der gerendert wird (z.B. "de")
 * @param {string} props.root      relativer Weg zum Hauptordner ("./", "../" …), siehe helpers.js
 * @param {boolean} props.editor   true in der CMS-Vorschau
 */
export default function Site({ settings = {}, page = {}, pages = [], lang, root = '/', editor = false }) {
  // Pfade (Bilder, Links) relativ zu dieser Seite – VOR allen Sections setzen
  setRoot(root);
  // Sprache für t(), localize(), pageUrl() & Co. festlegen – VOR allen Sections
  const { languages, defaultLang } = languageConfig(settings.site);
  setLanguageState({ lang, defaultLang, languages });
  const current = languages.includes(lang) ? lang : defaultLang;

  const theme = resolveTheme(settings.theme);
  const layout = settings.layout || {};
  const site = {
    ...settings.site,
    title: localize(settings.site?.title, current),
    description: localize(settings.site?.description, current),
  };
  const localizedPage = {
    ...page,
    title: localize(page.title, current),
    navLabel: localize(page.navLabel, current),
    description: localize(page.description, current),
  };
  const localizedPages = pages.map((p) => ({ ...p, title: localize(p.title, current), navLabel: localize(p.navLabel, current) }));
  const context = {
    site,
    theme,
    page: localizedPage,
    pages: localizedPages,
    lang: current,
    languages,
    defaultLang,
    editor,
  };
  useRevealSections(theme.reveal_on_scroll && !editor);

  return (
    <SiteContext.Provider value={context}>
      <ThemeStyle theme={theme} />
      <div
        className={cx(
          'site',
          theme.background_fixed && 'site--bg-fixed',
          theme.reveal_on_scroll && 'site--reveal',
          editor && 'site--editor',
        )}
        style={{ '--tilt-strength': (theme.tilt_strength ?? 100) / 100 }}
      >
        <SectionGroup list={layout.header} group="header" editor={editor} lang={current} as="header" />
        <SectionGroup list={page.sections} group="page" editor={editor} lang={current} as="main" />
        <SectionGroup list={layout.footer} group="footer" editor={editor} lang={current} as="footer" />
      </div>
    </SiteContext.Provider>
  );
}
