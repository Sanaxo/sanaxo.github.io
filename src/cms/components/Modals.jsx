/**
 * Alle Dialoge des CMS: Section hinzufügen, Mediathek, neue Seite,
 * Seite löschen, Build.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useEditor, useEdit, useLang } from '../context.js';
import { ops, slugify, getSectionList } from '../state.js';
import { api } from '../api.js';
import Icon from './Icons.jsx';

function Modal({ title, onClose, children, footer, size = 'md' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__backdrop" onClick={onClose} />
      <div className={`modal__box modal__box--${size}`}>
        <div className="modal__head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Schließen">
            <Icon name="close" />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function AddSectionModal({ group, close }) {
  const { state } = useEditor();
  const edit = useEdit();
  const [query, setQuery] = useState('');
  const existing = getSectionList(structuredClone(state.content), group, state.ui.pageHandle);

  const entries = Object.entries(state.schemas || {})
    .filter(([, s]) => s.groups.includes(group))
    .filter(([type, s]) => (s.name + type + s.description).toLowerCase().includes(query.toLowerCase()));

  return (
    <Modal title="Section hinzufügen" onClose={close} size="lg">
      <div className="search">
        <Icon name="search" />
        <input autoFocus placeholder="Suchen …" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="section-picker">
        {entries.map(([type, schema]) => {
          const count = existing.filter((s) => s.type === type).length;
          const full = schema.limit > 0 && count >= schema.limit;
          return (
            <button
              key={type}
              className="section-picker__item"
              disabled={full}
              onClick={() => {
                edit(ops.addSection(group, type, schema));
                close();
              }}
            >
              <span className="section-picker__icon">{schema.icon}</span>
              <strong>{schema.name}</strong>
              <span>{schema.description || type}</span>
              {full && <em>Schon vorhanden</em>}
            </button>
          );
        })}
        {!entries.length && <p className="muted">Keine passende Section gefunden.</p>}
      </div>
      <p className="modal__hint">
        Eigene Sections: neue Datei in <code>theme/sections/</code> anlegen (oder <code>npm run new:section</code>) – sie
        erscheint hier automatisch.
      </p>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
const formatSize = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.ceil(b / 1e3)} KB`);

function MediaModal({ kind = 'image', current, onSelect, close }) {
  const { toast } = useEditor();
  const [files, setFiles] = useState(null);
  const [folder, setFolder] = useState('');
  const [query, setQuery] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const load = () => api.listMedia().then(setFiles).catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    load();
  }, []);

  const folders = useMemo(() => [...new Set((files || []).map((f) => f.folder))].sort(), [files]);
  const visible = (files || []).filter(
    (f) =>
      (kind === 'any' || f.kind === kind) &&
      (!folder || f.folder === folder) &&
      f.name.toLowerCase().includes(query.toLowerCase()),
  );

  const upload = async (fileList) => {
    const target = folder || 'uploads';
    let last = null;
    for (const file of fileList) {
      try {
        const res = await api.uploadMedia(target, file);
        last = res.path;
      } catch (e) {
        toast(`Upload fehlgeschlagen: ${e.message}`, 'error');
      }
    }
    await load();
    if (last) toast(`Hochgeladen nach /assets/${target}/`, 'success');
  };

  return (
    <Modal title={kind === 'video' ? 'Video auswählen' : 'Mediathek'} onClose={close} size="xl">
      <div
        className={`media-library ${dragOver ? 'is-drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          upload(e.dataTransfer.files);
        }}
      >
        <div className="media-library__side">
          <button className={!folder ? 'is-active' : ''} onClick={() => setFolder('')}>
            <Icon name="folder" size={14} /> Alle
          </button>
          {folders.map((f) => (
            <button key={f} className={folder === f ? 'is-active' : ''} onClick={() => setFolder(f)}>
              <Icon name="folder" size={14} /> {f || '(Hauptordner)'}
            </button>
          ))}
        </div>
        <div className="media-library__main">
          <div className="media-library__toolbar">
            <div className="search">
              <Icon name="search" />
              <input placeholder="Dateien suchen …" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <button className="btn btn--primary" onClick={() => inputRef.current.click()}>
              <Icon name="upload" /> Hochladen
            </button>
            <input ref={inputRef} type="file" multiple hidden onChange={(e) => upload(e.target.files)} />
          </div>
          {!files ? (
            <p className="muted">Lade …</p>
          ) : (
            <div className="media-grid">
              {visible.map((f) => (
                <button
                  key={f.path}
                  className={`media-grid__item ${f.path === current ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelect(f.path);
                    close();
                  }}
                  title={f.path}
                >
                  {f.kind === 'video' ? (
                    <video src={f.path} muted preload="metadata" />
                  ) : f.kind === 'image' ? (
                    <img src={f.path} alt="" loading="lazy" />
                  ) : (
                    <span className="media-grid__file">{f.name.split('.').pop()}</span>
                  )}
                  <span className="media-grid__name">{f.name}</span>
                  <span className="media-grid__size">{formatSize(f.size)}</span>
                </button>
              ))}
              {!visible.length && <p className="muted">Keine Dateien. Ziehe Dateien hierher, um sie hochzuladen.</p>}
            </div>
          )}
          <p className="modal__hint">
            Dateien liegen in <code>assets/{folder || '…'}</code>. Uploads landen im gewählten Ordner (sonst{' '}
            <code>uploads/</code>). Tipp: Bilder vorher verkleinern (z.B. WebP, max. 2000px).
          </p>
        </div>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
function NewPageModal({ copyFrom, close }) {
  const { state, toast } = useEditor();
  const edit = useEdit();
  const { L } = useLang();
  const [title, setTitle] = useState(copyFrom ? `${L(state.content.pages[copyFrom].title)} Kopie` : '');
  const [handle, setHandle] = useState('');
  const [template, setTemplate] = useState(copyFrom || '');
  const finalHandle = handle || slugify(title);

  const create = () => {
    if (!title.trim() || !finalHandle) return toast('Bitte einen Titel eingeben', 'error');
    if (state.content.pages[finalHandle]) return toast(`Die Seite „${finalHandle}“ gibt es schon`, 'error');
    edit(ops.createPage(finalHandle, title.trim(), template || null));
    close();
  };

  return (
    <Modal
      title={copyFrom ? 'Seite duplizieren' : 'Neue Seite'}
      onClose={close}
      footer={
        <>
          <button className="btn btn--ghost" onClick={close}>
            Abbrechen
          </button>
          <button className="btn btn--primary" onClick={create}>
            Seite anlegen
          </button>
        </>
      }
    >
      <div className="field">
        <label className="field__label">Titel</label>
        <input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} />
      </div>
      <div className="field">
        <label className="field__label">Adresse</label>
        <div className="input-group">
          <span>/</span>
          <input className="input" placeholder={slugify(title) || 'meine-seite'} value={handle} onChange={(e) => setHandle(slugify(e.target.value))} />
          <span>/</span>
        </div>
      </div>
      <div className="field">
        <label className="field__label">Vorlage</label>
        <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
          <option value="">Leere Seite</option>
          {Object.entries(state.content.pages).map(([h, p]) => (
            <option key={h} value={h}>
              Kopie von „{L(p.title)}“
            </option>
          ))}
        </select>
      </div>
    </Modal>
  );
}

function DeletePageModal({ handle, close }) {
  const { state } = useEditor();
  const { L } = useLang();
  const edit = useEdit();
  return (
    <Modal
      title="Seite löschen?"
      onClose={close}
      footer={
        <>
          <button className="btn btn--ghost" onClick={close}>
            Abbrechen
          </button>
          <button
            className="btn btn--danger"
            onClick={() => {
              edit(ops.deletePage(handle));
              close();
            }}
          >
            Löschen
          </button>
        </>
      }
    >
      <p>
        „{L(state.content.pages[handle]?.title)}“ wird entfernt. Die Datei <code>content/pages/{handle}.json</code> wird beim
        nächsten Speichern gelöscht – bis dahin kannst du es mit <kbd>Strg</kbd>+<kbd>Z</kbd> rückgängig machen.
      </p>
    </Modal>
  );
}

function BuildModal({ close }) {
  const { dirty, save, build, runBuild } = useEditor();
  const running = build.status === 'running';
  // Ungespeichertes erst speichern – save() startet den Build dann selbst
  const run = () => (dirty ? save() : runBuild());

  return (
    <Modal
      title="Seite bauen"
      onClose={close}
      size="lg"
      footer={
        <>
          <button className="btn btn--ghost" onClick={close}>
            Schließen
          </button>
          <button className="btn btn--primary" onClick={run} disabled={running}>
            {running ? <span className="spinner" /> : <Icon name="rocket" />}{' '}
            {running ? 'Baue …' : dirty ? 'Speichern & bauen' : 'Jetzt neu bauen'}
          </button>
        </>
      }
    >
      <p>
        Erzeugt die fertige, statische Seite direkt im Hauptordner des Projekts (<code>index.html</code>,{' '}
        <code>sketches/</code>, <code>en/</code> …). Die Bilder und Videos kommen direkt aus <code>assets/</code>. Das
        passiert automatisch bei jedem{' '}
        <strong>Speichern</strong> – hier kannst du den letzten Build ansehen oder neu starten.
      </p>
      <p className="muted">
        Veröffentlichen: committen & auf <code>main</code> pushen – GitHub Pages liefert den Hauptordner aus (siehe
        README). Ansehen: <code>npm run preview</code> oder einfach <code>index.html</code> im Projektordner doppelklicken.
      </p>
      {running && <div className="build-result">Baue die Seite …</div>}
      {!running && build.status !== 'idle' && (
        <div className={`build-result ${build.status === 'ok' ? 'is-ok' : 'is-error'}`}>
          <strong>
            {build.status === 'ok' ? '✔ Build erfolgreich' : '✖ Build fehlgeschlagen'}
            {build.finishedAt && ` · ${build.finishedAt.toLocaleTimeString('de')}`}
          </strong>
          <pre>{build.log}</pre>
        </div>
      )}
      {build.status === 'idle' && !running && <p className="muted">In dieser Sitzung wurde noch nicht gebaut.</p>}
    </Modal>
  );
}

function QuitModal({ close }) {
  const { dirty, quit, build } = useEditor();
  const building = build.status === 'running';

  return (
    <Modal
      title="CMS beenden?"
      onClose={close}
      footer={
        <>
          <button className="btn btn--ghost" onClick={close}>
            Abbrechen
          </button>
          {dirty ? (
            <>
              <button className="btn btn--danger" onClick={() => quit()}>
                Ohne Speichern beenden
              </button>
              <button className="btn btn--primary" onClick={() => quit({ saveFirst: true })}>
                <Icon name="save" /> Speichern & beenden
              </button>
            </>
          ) : (
            <button className="btn btn--primary" onClick={() => quit()}>
              <Icon name="power" /> Beenden
            </button>
          )}
        </>
      }
    >
      <p>Der lokale CMS-Server wird gestoppt. Zum Weiterarbeiten wieder <code>npm run dev</code> starten.</p>
      {dirty && (
        <p className="notice notice--error">
          Du hast <strong>ungespeicherte Änderungen</strong>. „Speichern & beenden“ speichert sie und baut die Seite
          die Seite vorher noch.
        </p>
      )}
      {building && <p className="muted">Ein Build läuft gerade – das CMS wartet, bis er fertig ist.</p>}
    </Modal>
  );
}

export default function Modals() {
  const { state, dispatch } = useEditor();
  const modal = state.ui.modal;
  if (!modal) return null;
  const close = () => dispatch({ type: 'UI', patch: { modal: null } });

  switch (modal.type) {
    case 'add-section':
      return <AddSectionModal group={modal.group} close={close} />;
    case 'media':
      return <MediaModal kind={modal.kind} current={modal.current} onSelect={modal.onSelect} close={close} />;
    case 'new-page':
      return <NewPageModal copyFrom={modal.copyFrom} close={close} />;
    case 'delete-page':
      return <DeletePageModal handle={modal.handle} close={close} />;
    case 'build':
      return <BuildModal close={close} />;
    case 'quit':
      return <QuitModal close={close} />;
    default:
      return null;
  }
}
