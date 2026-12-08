/**
 * Das CMS: TopBar oben, Sections links, Vorschau in der Mitte, Einstellungen rechts.
 *
 * Speichern schreibt die Inhalte nach content/ und baut danach automatisch die
 * fertige Seite in den Hauptordner des Repos. Läuft gerade schon ein Build, wird danach genau
 * ein weiterer gestartet (damit immer der neueste Stand gebaut ist).
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { reducer, initialState } from './state.js';
import { api } from './api.js';
import { EditorContext } from './context.js';
import TopBar from './components/TopBar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Preview from './components/Preview.jsx';
import Inspector from './components/Inspector.jsx';
import Modals from './components/Modals.jsx';
import Toasts from './components/Toasts.jsx';

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((text, kind = 'info') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // Inhalte laden
  useEffect(() => {
    api
      .loadContent()
      .then((content) => dispatch({ type: 'LOAD', content }))
      .catch((error) => dispatch({ type: 'ERROR', error: error.message }));
  }, []);

  const dirty = state.content && JSON.stringify(state.content) !== state.savedJson;

  // ---------------------------------------------------------------- Build
  // status: idle | running | ok | error   (log = Ausgabe von scripts/build-site.js)
  const [build, setBuild] = useState({ status: 'idle', log: '', finishedAt: null });
  const buildRunning = useRef(false);
  const buildAgain = useRef(false);

  const runBuild = useCallback(async () => {
    if (buildRunning.current) {
      buildAgain.current = true; // nach dem aktuellen Build noch einmal bauen
      return;
    }
    buildRunning.current = true;
    setBuild((b) => ({ ...b, status: 'running' }));
    try {
      const result = await api.build();
      setBuild({ status: result.ok ? 'ok' : 'error', log: result.log || '', finishedAt: new Date() });
      if (!result.ok) toast('Build fehlgeschlagen – Details unter „Build“', 'error');
    } catch (error) {
      setBuild({ status: 'error', log: error.message, finishedAt: new Date() });
      toast(`Build fehlgeschlagen: ${error.message}`, 'error');
    }
    buildRunning.current = false;
    if (buildAgain.current) {
      buildAgain.current = false;
      runBuild();
    }
  }, [toast]);

  // ---------------------------------------------------------------- Beenden
  // quitState: null | 'quitting' | 'done'
  const [quitState, setQuitState] = useState(null);

  const quit = useCallback(
    async ({ saveFirst = false } = {}) => {
      setQuitState('quitting');
      try {
        if (saveFirst && state.content) {
          await api.saveContent(state.content);
          dispatch({ type: 'SAVED', json: JSON.stringify(state.content) });
          await api.build(); // fertig bauen, bevor der Server stoppt
        }
        await api.shutdown(); // wartet serverseitig auch auf einen laufenden Build
      } catch (error) {
        // Nur "Verbindung weg" heißt: Server ist schon aus. Alles andere ist ein echter Fehler.
        if (!(error instanceof TypeError)) {
          setQuitState(null);
          toast(`Beenden fehlgeschlagen: ${error.message} – läuft das CMS noch mit altem Stand? Dann npm run dev neu starten.`, 'error');
          return;
        }
      }
      setQuitState('done');
      setTimeout(() => window.close(), 400); // klappt nur, wenn der Browser es erlaubt
    },
    [state.content, toast],
  );

  // ---------------------------------------------------------------- Speichern (+ Build)
  const save = useCallback(async () => {
    if (!state.content) return false;
    try {
      await api.saveContent(state.content);
      dispatch({ type: 'SAVED', json: JSON.stringify(state.content) });
      toast('Gespeichert ✓ – Seite wird gebaut …', 'success');
      runBuild();
      return true;
    } catch (error) {
      toast(`Speichern fehlgeschlagen: ${error.message}`, 'error');
      return false;
    }
  }, [state.content, toast, runBuild]);

  // Tastenkürzel
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (key === 's') {
        e.preventDefault();
        save();
      } else if (key === 'z' && !inField) {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'REDO' : 'UNDO' });
      } else if (key === 'y' && !inField) {
        e.preventDefault();
        dispatch({ type: 'REDO' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  // Warnung beim Schließen mit ungespeicherten Änderungen
  useEffect(() => {
    if (!dirty || quitState) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, quitState]);

  const editor = useMemo(
    () => ({ state, dispatch, save, dirty, toast, build, runBuild, quit }),
    [state, save, dirty, toast, build, runBuild, quit],
  );

  if (quitState === 'quitting') return <div className="cms-splash">CMS wird beendet …</div>;
  if (quitState === 'done')
    return (
      <div className="cms-splash">
        <strong>Das CMS ist beendet.</strong>
        <span>Du kannst dieses Fenster jetzt schließen. Neu starten mit „npm run dev“.</span>
      </div>
    );
  if (state.status === 'loading') return <div className="cms-splash">Lade Inhalte …</div>;
  if (state.status === 'error')
    return (
      <div className="cms-splash cms-splash--error">
        <strong>Inhalte konnten nicht geladen werden</strong>
        <code>{state.error}</code>
        <span>Läuft das CMS über „npm run dev“?</span>
      </div>
    );

  return (
    <EditorContext.Provider value={editor}>
      <div className="cms">
        <TopBar />
        <div className="cms__body">
          <Sidebar />
          <Preview />
          <Inspector />
        </div>
        <Modals />
        <Toasts toasts={toasts} />
      </div>
    </EditorContext.Provider>
  );
}
