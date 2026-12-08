import { useEffect, useRef, useState } from 'react';
import { useEditor, useLang } from '../context.js';
import { pageList } from '../../theme/lib/content.js';
import Icon from './Icons.jsx';

const DEVICES = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'tablet', label: 'Tablet' },
  { id: 'mobile', label: 'Handy' },
];

function PageSwitcher() {
  const { state, dispatch } = useEditor();
  const { L } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const pages = state.content.pages;
  const current = pages[state.ui.pageHandle];
  const list = [...pageList(pages), ...(pages['404'] ? [{ handle: '404', title: pages['404'].title }] : [])];

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const go = (handle) => {
    dispatch({ type: 'UI', patch: { pageHandle: handle, selection: null } });
    setOpen(false);
  };

  return (
    <div className="page-switcher" ref={ref}>
      <button className="page-switcher__button" onClick={() => setOpen(!open)}>
        <Icon name="page" />
        <span className="page-switcher__title">{L(current?.title)}</span>
        <span className="page-switcher__handle">/{state.ui.pageHandle === 'index' ? '' : state.ui.pageHandle}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <div className="dropdown page-switcher__menu">
          <div className="dropdown__label">Seiten</div>
          {list.map((p) => (
            <button
              key={p.handle}
              className={`dropdown__item ${p.handle === state.ui.pageHandle ? 'is-active' : ''}`}
              onClick={() => go(p.handle)}
            >
              <span>{L(p.title)}</span>
              <small>/{p.handle === 'index' ? '' : p.handle}</small>
            </button>
          ))}
          <div className="dropdown__sep" />
          <button
            className="dropdown__item dropdown__item--action"
            onClick={() => {
              setOpen(false);
              dispatch({ type: 'UI', patch: { modal: { type: 'new-page' } } });
            }}
          >
            <Icon name="plus" /> Neue Seite
          </button>
        </div>
      )}
    </div>
  );
}

/** Welche Sprache wird gerade bearbeitet? */
function LanguageSwitch() {
  const { dispatch } = useEditor();
  const { lang, languages, defaultLang } = useLang();
  if (languages.length < 2) return null;
  return (
    <div className="segmented lang-toggle" title="Sprache, die du gerade bearbeitest">
      {languages.map((code) => (
        <button
          key={code}
          className={code === lang ? 'is-active' : ''}
          onClick={() => dispatch({ type: 'UI', patch: { lang: code } })}
        >
          {code.toUpperCase()}
          {code === defaultLang && <span className="lang-toggle__star" title="Standardsprache">•</span>}
        </button>
      ))}
    </div>
  );
}

/** Build-Knopf mit Status: läuft gerade / fertig / Fehler. Klick öffnet Details. */
function BuildButton() {
  const { dispatch, build } = useEditor();
  const labels = {
    idle: 'Build',
    running: 'Baue …',
    ok: 'Seite gebaut',
    error: 'Build-Fehler',
  };
  const time = build.finishedAt
    ? ` (zuletzt ${build.finishedAt.toLocaleTimeString('de', { hour: '2-digit', minute: '2-digit' })})`
    : '';
  return (
    <button
      className={`btn btn--accent-outline build-btn build-btn--${build.status}`}
      onClick={() => dispatch({ type: 'UI', patch: { modal: { type: 'build' } } })}
      title={`Fertige Seite in docs/${time} – klicken für Details`}
    >
      {build.status === 'running' ? <span className="spinner" /> : <Icon name={build.status === 'error' ? 'close' : build.status === 'ok' ? 'check' : 'rocket'} />}
      {labels[build.status]}
    </button>
  );
}

export default function TopBar() {
  const { state, dispatch, save, dirty } = useEditor();
  const { ui } = state;
  const isSel = (kind) => ui.selection?.kind === kind;

  return (
    <header className="topbar">
      <div className="topbar__left">
        <div className="brand" title="Portfolio Pagebuilder">
          <span className="brand__mark">P</span>
          <span className="brand__name">Pagebuilder</span>
        </div>
        <PageSwitcher />
        <button
          className={`icon-btn ${isSel('page') ? 'is-active' : ''}`}
          title="Seiten-Einstellungen"
          onClick={() => dispatch({ type: 'SELECT', selection: { kind: 'page' } })}
        >
          <Icon name="settings" />
        </button>
        <LanguageSwitch />
      </div>

      <div className="topbar__center segmented">
        {DEVICES.map((d) => (
          <button
            key={d.id}
            className={ui.device === d.id ? 'is-active' : ''}
            onClick={() => dispatch({ type: 'UI', patch: { device: d.id } })}
            title={d.label}
          >
            <Icon name={d.id} />
          </button>
        ))}
      </div>

      <div className="topbar__right">
        <button className="icon-btn" title="Rückgängig (Strg+Z)" disabled={!state.past.length} onClick={() => dispatch({ type: 'UNDO' })}>
          <Icon name="undo" />
        </button>
        <button className="icon-btn" title="Wiederholen (Strg+Y)" disabled={!state.future.length} onClick={() => dispatch({ type: 'REDO' })}>
          <Icon name="redo" />
        </button>
        <span className="topbar__divider" />
        <button
          className={`btn btn--ghost ${isSel('theme') ? 'is-active' : ''}`}
          onClick={() => dispatch({ type: 'SELECT', selection: { kind: 'theme' } })}
        >
          <Icon name="palette" /> Theme
        </button>
        <button
          className={`btn ${dirty ? 'btn--primary' : 'btn--ghost'}`}
          onClick={save}
          disabled={!dirty}
          title="Speichern und Seite nach docs/ bauen (Strg+S)"
        >
          <Icon name={dirty ? 'save' : 'check'} /> {dirty ? 'Speichern' : 'Gespeichert'}
        </button>
        <BuildButton />
        <span className="topbar__divider" />
        <button
          className="icon-btn icon-btn--danger"
          title="CMS beenden (stoppt den lokalen Server)"
          aria-label="CMS beenden"
          onClick={() => dispatch({ type: 'UI', patch: { modal: { type: 'quit' } } })}
        >
          <Icon name="power" />
        </button>
      </div>
    </header>
  );
}
