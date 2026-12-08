/**
 * Rechte Spalte: Einstellungen der Auswahl
 * (Section, Block, Seite oder globales Theme).
 */
import { useState } from 'react';
import { useEditor, useEdit, useLang } from '../context.js';
import { ops, findSection, slugify } from '../state.js';
import { itemLabel } from './Sidebar.jsx';
import SettingField from './SettingField.jsx';
import Icon from './Icons.jsx';
import themeSchema from '../../theme/settings.schema.js';
import { defaultsFor } from '../../theme/lib/schema.js';
import { isTranslatable, getLocalizedRaw, setLocalized, localize, locales } from '../../theme/lib/i18n.js';

/**
 * Felder eines Schemas. Übersetzbare Felder (text, textarea, richtext) zeigen
 * und speichern automatisch den Wert der Sprache, die oben gewählt ist.
 */
function Fields({ settings, values, onChange, keyPrefix }) {
  const { lang, languages, defaultLang } = useLang();
  const multi = languages.length > 1;

  return settings.map((setting, i) => {
    const key = setting.id || `${setting.type}-${i}`;
    const raw = values?.[setting.id] ?? setting.default;

    if (!multi || !setting.id || !isTranslatable(setting)) {
      return <SettingField key={key} setting={setting} value={raw} onChange={(v) => onChange(setting.id, v, `${keyPrefix}:${setting.id}`)} />;
    }

    const value = getLocalizedRaw(raw, lang, defaultLang);
    const fallback = lang !== defaultLang ? localize(raw, defaultLang, defaultLang) : '';
    return (
      <SettingField
        key={key}
        badge={lang.toUpperCase()}
        setting={{
          ...setting,
          placeholder: fallback ? `${defaultLang.toUpperCase()}: ${String(fallback).slice(0, 80)}` : setting.placeholder,
        }}
        value={value}
        onChange={(v) => onChange(setting.id, setLocalized(raw, lang, v, defaultLang), `${keyPrefix}:${setting.id}:${lang}`)}
      />
    );
  });
}

function Empty() {
  return (
    <div className="inspector__empty">
      <Icon name="settings" size={30} />
      <p>Wähle links oder in der Vorschau eine Section aus, um sie zu bearbeiten.</p>
    </div>
  );
}

function SectionInspector({ selection }) {
  const { state, dispatch } = useEditor();
  const edit = useEdit();
  const { L } = useLang();
  const { group, sectionId, blockId } = selection;
  const section = findSection(structuredClone(state.content), group, state.ui.pageHandle, sectionId);
  const schema = state.schemas?.[section?.type];

  if (!section) return <Empty />;
  if (!schema)
    return (
      <div className="inspector__body">
        <p className="notice notice--error">
          Unbekannter Section-Typ „{section.type}“. Gibt es die Datei <code>src/theme/sections/{section.type}.jsx</code>?
        </p>
        <button className="btn btn--danger" onClick={() => edit(ops.removeSection(group, sectionId))}>
          <Icon name="trash" /> Section entfernen
        </button>
      </div>
    );

  // ---------- Block
  if (blockId) {
    const block = section.blocks.find((b) => b.id === blockId);
    if (!block) return <Empty />;
    const blockSchema = schema.blocks.find((b) => b.type === block.type);
    return (
      <>
        <div className="inspector__head">
          <button className="link-btn" onClick={() => dispatch({ type: 'SELECT', selection: { group, sectionId } })}>
            <Icon name="chevronLeft" size={14} /> {schema.name}
          </button>
          <h2>{itemLabel(block, blockSchema?.name || block.type, L, state.content.pages)}</h2>
          <span className="inspector__type">Block · {blockSchema?.name || block.type}</span>
        </div>
        <div className="inspector__body">
          {blockSchema ? (
            <Fields
              settings={blockSchema.settings}
              values={block.settings}
              keyPrefix={blockId}
              onChange={(k, v, key) => edit(ops.setBlockSetting(group, sectionId, blockId, k, v), key)}
            />
          ) : (
            <p className="notice">Dieser Block-Typ existiert im Schema nicht mehr.</p>
          )}
        </div>
        <div className="inspector__foot">
          <button className="btn btn--ghost" onClick={() => edit(ops.duplicateBlock(group, sectionId, blockId))}>
            <Icon name="copy" /> Duplizieren
          </button>
          <button className="btn btn--danger" onClick={() => edit(ops.removeBlock(group, sectionId, blockId))}>
            <Icon name="trash" /> Entfernen
          </button>
        </div>
      </>
    );
  }

  // ---------- Section
  return (
    <>
      <div className="inspector__head">
        <span className="inspector__glyph">{schema.icon}</span>
        <h2>{schema.name}</h2>
        <span className="inspector__type">
          Section · <code>src/theme/sections/{section.type}.jsx</code>
        </span>
      </div>
      <div className="inspector__body">
        {schema.description && <p className="field-paragraph">{schema.description}</p>}
        <Fields
          settings={schema.settings}
          values={section.settings}
          keyPrefix={sectionId}
          onChange={(k, v, key) => edit(ops.setSectionSetting(group, sectionId, k, v), key)}
        />
        <details className="advanced">
          <summary>Erweitert</summary>
          <SettingField
            setting={{ type: 'text', id: 'anchor', label: 'Anker-ID', info: 'Für Links wie #projekte. Nur a–z, 0–9 und -.' }}
            value={section.anchor || ''}
            onChange={(v) => edit(ops.setSectionField(group, sectionId, 'anchor', slugify(v)), `${sectionId}:anchor`)}
          />
        </details>
      </div>
      <div className="inspector__foot">
        <button className="btn btn--ghost" onClick={() => edit(ops.duplicateSection(group, sectionId))}>
          <Icon name="copy" /> Duplizieren
        </button>
        <button className="btn btn--danger" onClick={() => edit(ops.removeSection(group, sectionId))}>
          <Icon name="trash" /> Entfernen
        </button>
      </div>
    </>
  );
}

const SITE_SETTINGS = [
  { type: 'text', id: 'title', label: 'Titel der Website' },
  { type: 'textarea', id: 'description', label: 'Beschreibung (für Suchmaschinen)' },
  {
    type: 'text',
    id: 'basePath',
    translatable: false,
    label: 'Basis-Pfad',
    info: '„/“ für username.github.io – „/repo-name/“ wenn die Seite in einem Projekt-Repo liegt.',
  },
  {
    type: 'text',
    id: 'url',
    translatable: false,
    label: 'Adresse der Website (optional)',
    placeholder: 'https://sanaxo.github.io',
    info: 'Für vollständige hreflang-Links (Suchmaschinen finden so die Sprachversionen).',
  },
  { type: 'image', id: 'favicon', label: 'Favicon' },
];

const DETECTION_OPTIONS = [
  { value: 'off', label: 'Aus' },
  { value: 'browser', label: 'Browser-Sprache' },
  { value: 'geo', label: 'Standort (Zeitzone)' },
  { value: 'browser_geo', label: 'Browser-Sprache, sonst Standort' },
];

/** Gruppe „Sprachen“ in den Theme-Einstellungen */
function LanguageSettings() {
  const { state } = useEditor();
  const edit = useEdit();
  const { languages, defaultLang } = useLang();
  const site = state.content.settings.site || {};
  const [text, setText] = useState(languages.join(', '));

  const commit = () => {
    const list = [...new Set(text.toLowerCase().split(/[\s,;]+/).filter((l) => /^[a-z]{2}(-[a-z]{2,4})?$/.test(l)))];
    if (!list.length) return setText(languages.join(', '));
    setText(list.join(', '));
    edit((c) => {
      c.settings.site = c.settings.site || {};
      c.settings.site.languages = list;
      if (!list.includes(c.settings.site.defaultLanguage)) c.settings.site.defaultLanguage = list[0];
    });
  };
  const missing = languages.filter((l) => !locales[l]);

  return (
    <>
      <div className="field">
        <label className="field__label">Sprachen</label>
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        <small className="field__info">Kürzel mit Komma getrennt, z.B. „de, en“. Jede weitere Sprache bekommt eigene URLs (/en/…).</small>
      </div>
      <SettingField
        setting={{ type: 'select', id: 'defaultLanguage', label: 'Standardsprache', options: languages.map((l) => ({ value: l, label: l.toUpperCase() })), info: 'Liegt im Hauptordner der Seite (/), alle anderen darunter.' }}
        value={defaultLang}
        onChange={(v) => edit(ops.setSite('defaultLanguage', v))}
      />
      <SettingField
        setting={{ type: 'select', id: 'languageDetection', label: 'Automatische Spracherkennung', options: DETECTION_OPTIONS, info: 'Leitet Erstbesucher auf ihre Sprache um. Code: src/site/features/language-detection.js' }}
        value={site.languageDetection || 'off'}
        onChange={(v) => edit(ops.setSite('languageDetection', v))}
      />
      {missing.length > 0 && (
        <p className="notice notice--error">
          Für {missing.map((l) => l.toUpperCase()).join(', ')} gibt es keine Übersetzungsdatei. Lege{' '}
          <code>src/theme/locales/{missing[0]}.json</code> an (Kopie von de.json).
        </p>
      )}
      <p className="field-paragraph">
        Feste Texte (Buttons, Beschriftungen) stehen als Übersetzungs-Keys in <code>src/theme/locales/</code>.
      </p>
    </>
  );
}

function ThemeInspector() {
  const { state } = useEditor();
  const edit = useEdit();
  const [open, setOpen] = useState('Allgemein');
  const settings = state.content.settings;
  const groups = [
    { name: 'Allgemein', settings: SITE_SETTINGS, site: true },
    { name: 'Sprachen', languages: true },
    ...themeSchema,
  ];

  return (
    <>
      <div className="inspector__head">
        <span className="inspector__glyph">🎨</span>
        <h2>Theme-Einstellungen</h2>
        <span className="inspector__type">
          Gilt für alle Seiten · <code>src/theme/settings.schema.js</code>
        </span>
      </div>
      <div className="inspector__body inspector__body--flush">
        {groups.map((group) => (
          <div key={group.name} className={`accordion ${open === group.name ? 'is-open' : ''}`}>
            <button className="accordion__head" onClick={() => setOpen(open === group.name ? null : group.name)}>
              {group.name}
              <Icon name={open === group.name ? 'chevronDown' : 'chevronRight'} size={14} />
            </button>
            {open === group.name && (
              <div className="accordion__body">
                {group.languages ? (
                  <LanguageSettings />
                ) : group.site ? (
                  <Fields
                    settings={group.settings}
                    values={settings.site}
                    keyPrefix="site"
                    onChange={(k, v, key) => edit(ops.setSite(k, v), key)}
                  />
                ) : (
                  <Fields
                    settings={group.settings}
                    values={{ ...defaultsFor(group.settings), ...settings.theme }}
                    keyPrefix="theme"
                    onChange={(k, v, key) => edit(ops.setTheme(k, v), key)}
                  />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="inspector__foot">
        <button className="btn btn--ghost" onClick={() => edit(ops.resetTheme())}>
          Theme auf Standard zurücksetzen
        </button>
      </div>
    </>
  );
}

function PageInspector() {
  const { state, dispatch, toast } = useEditor();
  const edit = useEdit();
  const { L } = useLang();
  const handle = state.ui.pageHandle;
  const page = state.content.pages[handle];
  const [newHandle, setNewHandle] = useState(handle);
  const special = handle === 'index' || handle === '404';

  const rename = () => {
    const to = slugify(newHandle);
    if (!to || to === handle) return setNewHandle(handle);
    if (state.content.pages[to]) return toast(`Es gibt schon eine Seite „${to}“`, 'error');
    edit(ops.renamePage(handle, to));
    setNewHandle(to);
  };

  const fields = [
    { type: 'text', id: 'title', label: 'Seitentitel' },
    { type: 'text', id: 'navLabel', label: 'Name in der Navigation' },
    { type: 'textarea', id: 'description', label: 'Beschreibung (Meta-Description)' },
    { type: 'checkbox', id: 'showInNav', label: 'In der Navigation anzeigen' },
    { type: 'number', id: 'navOrder', label: 'Position in der Navigation', info: 'Kleinere Zahl = weiter vorne' },
  ];

  return (
    <>
      <div className="inspector__head">
        <span className="inspector__glyph">📄</span>
        <h2>{L(page.title)}</h2>
        <span className="inspector__type">
          Seite · <code>content/pages/{handle}.json</code>
        </span>
      </div>
      <div className="inspector__body">
        <div className="field">
          <label className="field__label">Adresse (Handle)</label>
          <div className="input-group">
            <span>/</span>
            <input
              className="input"
              value={newHandle}
              disabled={special}
              onChange={(e) => setNewHandle(e.target.value)}
              onBlur={rename}
              onKeyDown={(e) => e.key === 'Enter' && rename()}
            />
            <span>/</span>
          </div>
          <small className="field__info">
            {special ? 'Start- und 404-Seite können nicht umbenannt werden.' : 'Links auf diese Seite werden automatisch angepasst.'}
          </small>
        </div>
        <Fields
          settings={fields}
          values={{ showInNav: true, ...page }}
          keyPrefix={`page-${handle}`}
          onChange={(k, v, key) => edit(ops.setPageField(k, v), key)}
        />
      </div>
      <div className="inspector__foot">
        <button
          className="btn btn--ghost"
          onClick={() => dispatch({ type: 'UI', patch: { modal: { type: 'new-page', copyFrom: handle } } })}
        >
          <Icon name="copy" /> Duplizieren
        </button>
        {!special && (
          <button
            className="btn btn--danger"
            onClick={() => dispatch({ type: 'UI', patch: { modal: { type: 'delete-page', handle } } })}
          >
            <Icon name="trash" /> Seite löschen
          </button>
        )}
      </div>
    </>
  );
}

export default function Inspector() {
  const { state } = useEditor();
  const sel = state.ui.selection;
  let content = <Empty />;
  if (sel?.kind === 'theme') content = <ThemeInspector />;
  else if (sel?.kind === 'page') content = <PageInspector key={state.ui.pageHandle} />;
  else if (sel?.sectionId) content = <SectionInspector selection={sel} key={sel.sectionId + (sel.blockId || '')} />;

  return (
    <aside className="inspector">
      <div className="panel-title">Einstellungen</div>
      <div className="inspector__inner">{content}</div>
    </aside>
  );
}
